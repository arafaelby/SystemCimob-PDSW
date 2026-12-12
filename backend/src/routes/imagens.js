
import express, { Router } from 'express';
import sharp from 'sharp';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile, unlink, readFile } from 'node:fs/promises';
import path from 'node:path';
import { v2 as cloudinary } from 'cloudinary';
import { prisma as db } from '../database/prisma.js';
import { autenticar, permitir } from '../middlewares/auth.js';
import { erro, serial } from '../services/seguranca.js';
import { id } from '../validators/comercial.js';

export const imagens = Router();

const root = path.resolve(process.env.UPLOAD_DIR || 'uploads');
const base = '/imoveis/:id/imagens';
const guard = [autenticar, permitir('imoveis.gerenciar')];

const usarCloudinary = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
);

if (usarCloudinary) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true
  });
}

const file = k => {
  if (!/^[a-f0-9-]{36}\.webp$/.test(k)) {
    throw erro(500, 'Chave inválida');
  }
  return path.join(root, k);
};

const imagemCloud = chave =>
  /^cloud:[a-f0-9-]{36}$/.test(chave);

const publicId = chave =>
  'systemcimob/' + chave.slice(6);

async function salvarImagem(chave, buffer) {
  if (imagemCloud(chave)) {
    await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          public_id: publicId(chave),
          resource_type: 'image',
          type: 'authenticated',
          format: 'webp',
          overwrite: false
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );

      stream.on('error', reject);
      stream.end(buffer);
    });
  } else {
    await mkdir(root, { recursive: true });
    await writeFile(file(chave), buffer, { flag: 'wx' });
  }
}

async function lerImagem(chave) {
  if (imagemCloud(chave)) {
    if (!usarCloudinary) {
      throw erro(503, 'Armazenamento indisponível');
    }

    const url = cloudinary.utils.private_download_url(
      publicId(chave),
      'webp',
      {
        resource_type: 'image',
        type: 'authenticated',
        expires_at: Math.floor(Date.now() / 1000) + 60
      }
    );

    const resposta = await fetch(url, {
      signal: AbortSignal.timeout(15000)
    });

    if (!resposta.ok) {
      throw erro(404, 'Arquivo não encontrado');
    }

    return Buffer.from(await resposta.arrayBuffer());
  }

  return readFile(file(chave));
}

async function removerImagem(chave) {
  if (imagemCloud(chave)) {
    if (!usarCloudinary) {
      throw erro(503, 'Armazenamento indisponível');
    }

    await cloudinary.uploader.destroy(publicId(chave), {
      resource_type: 'image',
      type: 'authenticated',
      invalidate: true
    });
  } else {
    await unlink(file(chave));
  }
}

imagens.post(
  base,
  ...guard,
  express.raw({
    type: ['image/jpeg', 'image/png', 'image/webp'],
    limit: '3mb'
  }),
  async (req, res) => {
    const k = id.parse(req.params.id);

    if (!Buffer.isBuffer(req.body) || !req.body.length) {
      throw erro(415, 'Envie JPEG, PNG ou WebP');
    }

    let out;

    try {
      const image = sharp(req.body, {
        limitInputPixels: 25000000,
        failOn: 'error'
      });

      const meta = await image.metadata();

      if (
        !['jpeg', 'png', 'webp'].includes(meta.format) ||
        meta.pages > 1
      ) {
        throw Error();
      }

      out = await image
        .rotate()
        .resize({
          width: 2000,
          height: 2000,
          fit: 'inside',
          withoutEnlargement: true
        })
        .webp({ quality: 85 })
        .toBuffer();
    } catch {
      throw erro(400, 'Imagem inválida');
    }

    if (!await db.imovel.count({
      where: { id_imovel: k, ativo: true }
    })) {
      throw erro(404, 'Imóvel não encontrado');
    }

    if (process.env.NODE_ENV === 'production' && !usarCloudinary) {
      throw erro(503, 'Armazenamento de imagens não configurado');
    }

    const chave = usarCloudinary
      ? 'cloud:' + randomUUID()
      : randomUUID() + '.webp';

    try {
      await salvarImagem(chave, out);
    } catch {
      throw erro(503, 'Não foi possível armazenar a imagem');
    }

    let row;

    try {
      row = await serial(db, async tx => {
        if (!await tx.imovel.count({
          where: { id_imovel: k, ativo: true }
        })) {
          throw erro(404, 'Imóvel não encontrado');
        }

        const x = await tx.imagem_imovel.create({
          data: {
            id_imovel: k,
            chave,
            mime: 'image/webp'
          }
        });

        await tx.log_auditoria.create({
          data: {
            id_usuario: req.usuario.id,
            entidade: 'imagem_imovel',
            id_entidade: BigInt(x.id_imagem),
            acao: 'CRIAR'
          }
        });

        return x;
      });
    } catch (e) {
      await removerImagem(chave).catch(() => {});
      throw e;
    }

    res.status(201).json(row);
  }
);

imagens.get(
  base + '/:imagem',
  ...guard,
  async (req, res) => {
    const x = await db.imagem_imovel.findFirst({
      where: {
        id_imovel: id.parse(req.params.id),
        id_imagem: id.parse(req.params.imagem)
      }
    });

    if (!x) throw erro(404, 'Imagem não encontrada');

    let data;

    try {
      data = await lerImagem(x.chave);
    } catch {
      throw erro(404, 'Arquivo não encontrado');
    }

    res
      .set('Cross-Origin-Resource-Policy', 'cross-origin')
      .set('Cache-Control', 'private, no-store')
      .type('image/webp')
      .send(data);
  }
);

imagens.delete(
  base + '/:imagem',
  ...guard,
  async (req, res) => {
    const x = await serial(db, async tx => {
      const x = await tx.imagem_imovel.findFirst({
        where: {
          id_imovel: id.parse(req.params.id),
          id_imagem: id.parse(req.params.imagem)
        }
      });

      if (!x) throw erro(404, 'Imagem não encontrada');

      await tx.imagem_imovel.delete({
        where: { id_imagem: x.id_imagem }
      });

      await tx.log_auditoria.create({
        data: {
          id_usuario: req.usuario.id,
          entidade: 'imagem_imovel',
          id_entidade: BigInt(x.id_imagem),
          acao: 'EXCLUIR'
        }
      });

      return x;
    });

    await removerImagem(x.chave).catch(() => {
      console.error('Falha ao remover imagem do armazenamento');
    });

    res.status(204).end();
  }
);
