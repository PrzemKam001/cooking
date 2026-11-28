const fs = require('fs');
const path = require('path');
const anchor = require('@project-serum/anchor');
const { PublicKey, SystemProgram, Transaction } = require('@solana/web3.js');
const splToken = require('@solana/spl-token');

// 1️⃣ IDL
const idlPath = path.resolve(__dirname, '../presale-program/target/idl/presale_program.json');
const idl = JSON.parse(fs.readFileSync(idlPath, 'utf8'));
console.log("✅ IDL wczytane pomyślnie.");

// 2️⃣ Program i mint
const PROGRAM_ID = new PublicKey("DzTwV4L3WzfEcNS4oSqkfn8HSq2yEBf9cMDuA5TrcpdD");
const PREMY_MINT = new PublicKey("5X2YkfuJmzG3yWB75cHF4twXYVGCti4BnNaZgXa7Ckw"); 

// 3️⃣ Provider
process.env.ANCHOR_PROVIDER_URL = "https://api.devnet.solana.com";
process.env.ANCHOR_WALLET = "C:\\Users\\fulls\\premay-admin.json"; 
const provider = anchor.AnchorProvider.env();
anchor.setProvider(provider);

const program = new anchor.Program(idl, PROGRAM_ID, provider);

(async () => {
  try {
    const connection = provider.connection;
    const wallet = provider.wallet.payer;

    // 4️⃣ PDA presale i vault authority
    const [PRESALE_PDA] = await PublicKey.findProgramAddress(
      [Buffer.from("presaleState"), PREMY_MINT.toBuffer()],
      PROGRAM_ID
    );
    const [VAULT_AUTHORITY_PDA] = await PublicKey.findProgramAddress(
      [Buffer.from("vault_authority"), PRESALE_PDA.toBuffer()],
      PROGRAM_ID
    );

    console.log("PRESALE PDA:", PRESALE_PDA.toBase58());
    console.log("VAULT AUTHORITY PDA:", VAULT_AUTHORITY_PDA.toBase58());

    // 5️⃣ Używamy istniejącego ATA admina
    const ADMIN_ATA = new PublicKey("HUdfaubkYyPqQhw7wTy4xH34ND4yopeHfUV24aa8DwVL");
    console.log("Admin ATA:", ADMIN_ATA.toBase58());

    // 6️⃣ Tworzymy vault ATA dla PDA jeśli nie istnieje
    const vaultAtaAddress = await splToken.getAssociatedTokenAddress(
      PREMY_MINT,
      VAULT_AUTHORITY_PDA,
      true
    );

    const vaultAtaInfo = await connection.getAccountInfo(vaultAtaAddress);
    if (!vaultAtaInfo) {
      const createVaultAtaIx = splToken.createAssociatedTokenAccountInstruction(
        wallet.publicKey,
        vaultAtaAddress,
        VAULT_AUTHORITY_PDA,
        PREMY_MINT
      );
      const tx = new Transaction().add(createVaultAtaIx);
      await provider.sendAndConfirm(tx);
      console.log("✅ Vault ATA utworzony:", vaultAtaAddress.toBase58());
    } else {
      console.log("Vault ATA istnieje:", vaultAtaAddress.toBase58());
    }

    // 7️⃣ Wywołanie initialize
    const tokenAmount = new anchor.BN(1000);
    const tx = await program.methods
      .initialize(tokenAmount)
      .accounts({
        presale: PRESALE_PDA,
        admin: wallet.publicKey,
        tokenMint: PREMY_MINT,
        adminTokenAccount: ADMIN_ATA,
        vaultTokenAccount: vaultAtaAddress,
        vaultSolAccount: VAULT_AUTHORITY_PDA,
        tokenProgram: splToken.TOKEN_2022_PROGRAM_ID,
        systemProgram: SystemProgram.programId,
      })
      .rpc();

    console.log("✅ Initialize transaction signature:", tx);

  } catch (err) {
    console.error("❌ Błąd podczas initialize:", err);
  }
})();
