const fs = require('fs');
const path = require('path');

// Ścieżka do IDL – zmień jeśli trzeba
const idlPath = path.resolve(__dirname, '../presale-program/target/idl/presale_program.json');

try {
  const idl = JSON.parse(fs.readFileSync(idlPath, 'utf8'));

  console.log("✅ IDL wczytane pomyślnie.\n");

  if (!idl.accounts || idl.accounts.length === 0) {
    console.log("⚠️  Brak kont zdefiniowanych w IDL (sekcja 'accounts' jest pusta).");
  } else {
    console.log("📄 Konta zdefiniowane w IDL:");
    idl.accounts.forEach(acc => {
      console.log(`- ${acc.name}: ${acc.type?.kind || 'BRAK TYPU'}`);
      if (acc.type?.fields) {
        acc.type.fields.forEach(f => {
          console.log(`   • ${f.name}: ${JSON.stringify(f.type)}`);
        });
      }
    });
  }

  if (!idl.instructions || idl.instructions.length === 0) {
    console.log("\n⚠️ Brak instrukcji w IDL.");
  } else {
    console.log("\n📄 Instrukcje zdefiniowane w IDL:");
    idl.instructions.forEach(inst => {
      console.log(`- ${inst.name}`);
    });
  }

} catch (err) {
  console.error("❌ Błąd przy wczytywaniu IDL:", err.message || err);
}
