// As fontes comerciais não ficam no repositório: na publicação elas vêm dos "secrets" do GitHub (em base64).
import fs from 'node:fs';
import path from 'node:path';
export const FONTES = [
  ["FONTE_BN_LIGHT","public/fonts/BlauerNue-Light.woff2"],
  ["FONTE_BN_REGULAR","public/fonts/BlauerNue-Regular.woff2"],
  ["FONTE_BN_MEDIUM","public/fonts/BlauerNue-Medium.woff2"],
  ["FONTE_BN_SEMIBOLD","public/fonts/BlauerNue-SemiBold.woff2"],
  ["FONTE_BN_BOLD","public/fonts/cases/BlauerNue-Bold.woff2"],
  ["FONTE_CLASH","public/fonts/cases/ClashDisplay-Medium.woff2"],
];
for (const [nome, arquivo] of FONTES) {
  if (fs.existsSync(arquivo)) continue;
  if (!process.env[nome]) { console.error('Falta o secret ' + nome); process.exit(1); }
  fs.mkdirSync(path.dirname(arquivo), { recursive: true });
  fs.writeFileSync(arquivo, Buffer.from(process.env[nome], 'base64'));
}
