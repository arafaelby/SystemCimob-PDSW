import {test,expect} from '@playwright/test';
for(const [perfil,key] of [['Administrador','ADMIN'],['Gerente','GERENTE'],['Corretor','CORRETOR']]){
 test(`login e controle de rotas: ${perfil}`,async({page})=>{
 const email=process.env[`E2E_${key}_EMAIL`],senha=process.env[`E2E_${key}_PASSWORD`];
 test.skip(!email||!senha,'Configure credenciais locais de teste');
 await page.goto('http://localhost:5173/');
 await page.locator('input[type=email]').fill(email);await page.locator('input[type=password]').fill(senha);await page.locator('button[type=submit]').click();await expect(page).toHaveURL(/\/painel$/);await page.reload();await expect(page).toHaveURL(/\/painel$/);
 await page.goto('http://localhost:5173/usuarios');await expect(page).toHaveURL(perfil==='Administrador'?/\/usuarios$/:/\/painel$/);
 await page.locator('button.logout-link').click();await expect(page).toHaveURL(/\/$/);
 await page.goto('http://localhost:5173/painel');await expect(page).toHaveURL(/\/$/);
 });
}
