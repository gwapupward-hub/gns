import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { GwapNames } from "../target/types/gwap_names";
import { PublicKey, Keypair, LAMPORTS_PER_SOL } from "@solana/web3.js";
import { assert } from "chai";

describe("gwap-names", () => {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);

  const program = anchor.workspace.GwapNames as Program<GwapNames>;
  const authority = provider.wallet as anchor.Wallet;

  const treasury = Keypair.generate();
  const user = Keypair.generate();
  const FEE = 0.01 * LAMPORTS_PER_SOL;
  const TEST_NAME = "papi";

  let registryPda: PublicKey;
  let namePda: PublicKey;
  let reversePda: PublicKey;

  before(async () => {
    // Airdrop to user
    const sig = await provider.connection.requestAirdrop(user.publicKey, 2 * LAMPORTS_PER_SOL);
    await provider.connection.confirmTransaction(sig);

    [registryPda] = PublicKey.findProgramAddressSync([Buffer.from("registry")], program.programId);
    [namePda] = PublicKey.findProgramAddressSync([Buffer.from("name"), Buffer.from(TEST_NAME)], program.programId);
    [reversePda] = PublicKey.findProgramAddressSync([Buffer.from("reverse"), user.publicKey.toBuffer()], program.programId);
  });

  it("initializes the registry", async () => {
    await program.methods
      .initializeRegistry(new anchor.BN(FEE), treasury.publicKey)
      .accounts({ registry: registryPda, authority: authority.publicKey })
      .rpc();

    const registry = await program.account.registryConfig.fetch(registryPda);
    assert.equal(registry.feeLamports.toNumber(), FEE);
    assert.equal(registry.treasury.toBase58(), treasury.publicKey.toBase58());
    assert.equal(registry.totalRegistered.toNumber(), 0);
  });

  it("registers a name", async () => {
    await program.methods
      .registerName(TEST_NAME, "https://ipfs.io/ipfs/QmTest")
      .accounts({
        registry: registryPda,
        nameRecord: namePda,
        reverseRecord: reversePda,
        owner: user.publicKey,
        treasury: treasury.publicKey,
      })
      .signers([user])
      .rpc();

    const record = await program.account.nameRecord.fetch(namePda);
    assert.equal(record.name, TEST_NAME);
    assert.equal(record.owner.toBase58(), user.publicKey.toBase58());

    const registry = await program.account.registryConfig.fetch(registryPda);
    assert.equal(registry.totalRegistered.toNumber(), 1);
  });

  it("rejects duplicate registration", async () => {
    const user2 = Keypair.generate();
    const sig = await provider.connection.requestAirdrop(user2.publicKey, LAMPORTS_PER_SOL);
    await provider.connection.confirmTransaction(sig);

    try {
      await program.methods
        .registerName(TEST_NAME, "https://ipfs.io/ipfs/QmOther")
        .accounts({
          registry: registryPda,
          nameRecord: namePda,
          reverseRecord: reversePda,
          owner: user2.publicKey,
          treasury: treasury.publicKey,
        })
        .signers([user2])
        .rpc();
      assert.fail("Should have thrown");
    } catch (err) {
      assert.include(err.message, "already in use");
    }
  });

  it("updates metadata", async () => {
    const newUri = "https://gateway.pinata.cloud/ipfs/QmUpdated";
    await program.methods
      .updateMetadata(newUri)
      .accounts({ nameRecord: namePda, owner: user.publicKey })
      .signers([user])
      .rpc();

    const record = await program.account.nameRecord.fetch(namePda);
    assert.equal(record.metadataUri, newUri);
  });

  it("sets primary name", async () => {
    await program.methods
      .setPrimaryName(TEST_NAME)
      .accounts({ reverseRecord: reversePda, owner: user.publicKey })
      .signers([user])
      .rpc();

    const reverse = await program.account.reverseRecord.fetch(reversePda);
    assert.equal(reverse.name, TEST_NAME);
  });

  it("rejects unauthorized metadata update", async () => {
    const badActor = Keypair.generate();
    const sig = await provider.connection.requestAirdrop(badActor.publicKey, LAMPORTS_PER_SOL);
    await provider.connection.confirmTransaction(sig);

    try {
      await program.methods
        .updateMetadata("https://evil.com")
        .accounts({ nameRecord: namePda, owner: badActor.publicKey })
        .signers([badActor])
        .rpc();
      assert.fail("Should have thrown");
    } catch (err) {
      assert.include(err.message, "Unauthorized");
    }
  });

  it("transfers a name", async () => {
    const newOwner = Keypair.generate();
    const sig = await provider.connection.requestAirdrop(newOwner.publicKey, LAMPORTS_PER_SOL);
    await provider.connection.confirmTransaction(sig);

    const [newReversePda] = PublicKey.findProgramAddressSync(
      [Buffer.from("reverse"), newOwner.publicKey.toBuffer()],
      program.programId
    );

    await program.methods
      .transferName(newOwner.publicKey)
      .accounts({
        nameRecord: namePda,
        oldReverse: reversePda,
        newReverse: newReversePda,
        owner: user.publicKey,
        newOwner: newOwner.publicKey,
      })
      .signers([user])
      .rpc();

    const record = await program.account.nameRecord.fetch(namePda);
    assert.equal(record.owner.toBase58(), newOwner.publicKey.toBase58());
  });

  it("releases a name and reclaims rent", async () => {
    // Register a fresh name to release
    const releaseName = "temp-name";
    const releaser = Keypair.generate();
    const sig = await provider.connection.requestAirdrop(releaser.publicKey, 2 * LAMPORTS_PER_SOL);
    await provider.connection.confirmTransaction(sig);

    const [releaseNamePda] = PublicKey.findProgramAddressSync([Buffer.from("name"), Buffer.from(releaseName)], program.programId);
    const [releaseReversePda] = PublicKey.findProgramAddressSync([Buffer.from("reverse"), releaser.publicKey.toBuffer()], program.programId);

    await program.methods
      .registerName(releaseName, "https://ipfs.io/ipfs/QmTemp")
      .accounts({
        registry: registryPda,
        nameRecord: releaseNamePda,
        reverseRecord: releaseReversePda,
        owner: releaser.publicKey,
        treasury: treasury.publicKey,
      })
      .signers([releaser])
      .rpc();

    const balanceBefore = await provider.connection.getBalance(releaser.publicKey);

    await program.methods
      .releaseName()
      .accounts({
        nameRecord: releaseNamePda,
        reverseRecord: releaseReversePda,
        owner: releaser.publicKey,
      })
      .signers([releaser])
      .rpc();

    const balanceAfter = await provider.connection.getBalance(releaser.publicKey);
    assert.isAbove(balanceAfter, balanceBefore, "Rent should be reclaimed");
  });
});
