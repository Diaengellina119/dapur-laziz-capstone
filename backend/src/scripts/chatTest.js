import dotenv from 'dotenv';
import path from 'path';
import readline from 'readline/promises';
import { stdin as input, stdout as output } from 'process';
import { fileURLToPath } from 'url';
import pool from '../config/db.js';
import { askDapurLadzizChat } from '../services/geminiChatService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const TEST_USER = { id: 1, username: 'zakiy', role: 'Karyawan' };

async function runSingle(message, history = []) {
  const result = await askDapurLadzizChat({
    message,
    history,
    user: TEST_USER,
  });
  const modeLabel = result.source === 'gemini' ? `Gemini (${result.model})` : result.source;
  const dbLabel = result.db_available ? 'db:connected' : 'db:offline(csv-menu)';
  console.log(`\n[Si Ladziz | ${modeLabel} | ${dbLabel}]`);
  console.log(result.reply);
  return result;
}

async function main() {
  const cliMessage = process.argv.slice(2).join(' ').trim();
  if (cliMessage) {
    await runSingle(cliMessage);
    return;
  }

  console.log('=== Uji Chatbot Si Ladziz (ketik "exit" untuk keluar) ===');
  const rl = readline.createInterface({ input, output });
  const history = [];

  try {
    while (true) {
      const prompt = (await rl.question('\nKamu: ')).trim();
      if (!prompt) continue;
      if (['exit', 'quit', 'keluar'].includes(prompt.toLowerCase())) break;

      const res = await runSingle(prompt, history);
      history.push({ role: 'user', text: prompt });
      history.push({ role: 'assistant', text: res.reply });
    }
  } finally {
    rl.close();
  }
}

main()
  .catch((err) => {
    console.error('Error saat menjalankan chat test:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end().catch(() => {});
  });
