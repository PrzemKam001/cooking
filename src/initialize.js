import fs from 'fs';
import * as anchor from '@project-serum/anchor';
import { PublicKey, SystemProgram } from '@solana/web3.js';
import {
  TOKEN_2022_PROGRAM_ID,
  getAssociatedTokenAddressSync,
  ASSOCIATED_TOKEN_PROGRAM_ID,
} from '@solana/spl-token';
import presaleIdl from './presale-program/target/idl/presale_program.json'; // <- popraw ścieżkę

// ===== KONFIG =====
const PROGRAM_ID = new PublicKey('DzTwV4L3WzfEcNS4oSqkfn8HSq2yEBf9cMDuA5TrcpdD');
const PREMY_MINT = new PublicKey('DaCVgKwMYLJ6vSSiv71AzrJ9Hhzzi76GgosikhL5REtQ');

// ===== Portfel admina z pliku =====
const ADMIN_KEYPAIR_PATH = 'C:/Users/fulls/premay-admin.json';
const secret = Uint8Array.from(JSON.parse(fs.readFileSync(ADMIN_KEYPAIR_PATH)));
const adminKeypair = anchor.web3.Keypair.fromSecretKey(secret);

// ===== Połączenie =====
const connection = new anchor.web3.Connection('https://api.devnet.solana.com', 'processed');
const wallet = new anchor.Wallet(adminKeypair);
const provider = new anchor.AnchorProvider(connection, wallet, { preflightCommitment: 'processed' });
anchor.setProvider(provider);

// ===== Program =====
const program = new anchor.Program(presaleIdl, PROGRAM_ID, provider);

(async () => {
  try {
    console.log('== Initialize Presale Config PDA ==');

    // PDAs
    const [CONFIG_PDA] = PublicKey.findProgramAddressSync(
      [Buffer.from('config'), PREMY_MINT.toBuffer()],
      PROGRAM_ID
    );
    const [VAULT_AUTHORITY_PDA] = PublicKey.findProgramAddressSync(
      [Buffer.from('vault_authority'), CONFIG_PDA.toBuffer()],
      PROGRAM_ID
    );
    const TOKEN_VAULT_ATA = getAssociatedTokenAddressSync(
      PREMY_MINT,
      VAULT_AUTHORITY_PDA,
      true,
      TOKEN_2022_PROGRAM_ID,
      ASSOCIATED_TOKEN_PROGRAM_ID
    );

    console.log('CONFIG PDA:', CONFIG_PDA.toBase58());
    console.log('VAULT AUTH PDA:', VAULT_AUTHORITY_PDA.toBase58());
    console.log('TOKEN VAULT ATA:', TOKEN_VAULT_ATA.toBase58());

    // Pobierz decimals tokena
    const mintInfo = await connection.getParsedAccountInfo(PREMY_MINT);
    const decimals = mintInfo.value.data.parsed.info.decimals;
    console.log('Token decimals:', decimals);

    // Ilość tokenów do wrzucenia do vault
    const tokenAmount = new anchor.BN(1000 * 10 ** decimals);

    const txSig = await program.methods
      .initialize(tokenAmount)
      .accounts({
        admin: adminKeypair.publicKey,
        config: CONFIG_PDA,
        mint: PREMY_MINT,
        vaultAuthority: VAULT_AUTHORITY_PDA,
        tokenVaultAta: TOKEN_VAULT_ATA,
        systemProgram: SystemProgram.programId,
        tokenProgram: TOKEN_2022_PROGRAM_ID,
        associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
        rent: anchor.web3.SYSVAR_RENT_PUBKEY,
      })
      .rpc();

    console.log('✅ Config PDA initialized. TX:', txSig);
  } catch (err) {
    console.error('❌ Error:', err);
  }
})();
