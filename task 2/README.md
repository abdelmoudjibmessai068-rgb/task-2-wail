# AES Encryption Web Application

This project is a modern, web-based Advanced Encryption Standard (AES) encryption and decryption application. It uses HTML, Vanilla CSS with a glassmorphism design, and Vanilla JavaScript with `crypto-js` for robust cryptographic operations.

## Features
- **Encrypt/Decrypt:** Perform symmetric encryption and decryption.
- **Key Sizes:** Supports AES-128, AES-192, and AES-256.
- **Modes of Operation:** Supports ECB, CBC, and CFB modes.
- **File System Interaction:** Save ciphertexts directly to `.txt` files, and load them back for decryption.

---

## High-Level Cryptography Explanations

### What is AES?
The **Advanced Encryption Standard (AES)** is a symmetric-key algorithm meaning the same key is used for both encrypting and decrypting the data. It is a **block cipher**, meaning it encrypts data in fixed-size blocks (specifically, 128-bit blocks).

To securely encrypt data, AES passes the data through several transformation rounds (substitution, transposition, and mixing). The number of rounds depends entirely on the size of the cryptographic key being used:
- **AES-128:** Uses a 128-bit key and performs **10 rounds**.
- **AES-192:** Uses a 192-bit key and performs **12 rounds**.
- **AES-256:** Uses a 256-bit key and performs **14 rounds**.

### Key Sizes & Security Level
- **AES-128:** Generally considered secure against brute-force attacks by conventional computers for the foreseeable future.
- **AES-192:** Provides an intermediate level of security.
- **AES-256:** Provides top-tier security and is considered quantum-resistant against Grover's algorithm, often required for top-secret government documents.

*Note on Key Handling in this App:* If your chosen password is not exactly 128, 192, or 256 bits, this application automatically derives a correctly sized key. It hashes your password using SHA-256 and truncates the resulting hash to match your chosen key size requirement (16, 24, or 32 bytes).

### Block Cipher Modes of Operation
Since AES only encrypts 128 bits at a time, a "Mode of Operation" defines how to securely encrypt messages larger than 128 bits.

1. **ECB (Electronic Codebook):**
   - *How it works:* Each 128-bit block is encrypted completely independently of the others.
   - *Security:* **Not secure.** Identical plaintext blocks will produce identical ciphertext blocks, potentially revealing patterns in the encrypted data. It does not use an Initialization Vector (IV).

2. **CBC (Cipher Block Chaining):**
   - *How it works:* Each plaintext block is XOR-ed with the *previous* ciphertext block before being encrypted. This "chains" the blocks together.
   - *Security:* **Highly secure.** Requires a random Initialization Vector (IV) for the first block to ensure that identical messages encrypted with the same key produce different ciphertexts.

3. **CFB (Cipher Feedback):**
   - *How it works:* Similar to CBC, but instead of encrypting the plaintext directly, it encrypts the previous ciphertext block (or the IV for the first block) and then XORs the result with the plaintext to create the new ciphertext. It turns a block cipher into a self-synchronizing stream cipher.
   - *Security:* **Highly secure.** Like CBC, it requires an IV.
