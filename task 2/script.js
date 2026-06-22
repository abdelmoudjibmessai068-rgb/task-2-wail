document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const inputText = document.getElementById('inputText');
    const secretKey = document.getElementById('secretKey');
    const operationRadios = document.getElementsByName('operation');
    const cipherMode = document.getElementById('cipherMode');
    const keyLengthRadios = document.getElementsByName('keyLength');
    const actionBtn = document.getElementById('actionBtn');
    const outputText = document.getElementById('outputText');
    const saveBtn = document.getElementById('saveBtn');
    const copyBtn = document.getElementById('copyBtn');
    const fileInput = document.getElementById('fileInput');

    // Utility to get selected radio value
    const getRadioValue = (name) => {
        const radios = document.getElementsByName(name);
        for (let radio of radios) {
            if (radio.checked) return radio.value;
        }
        return null;
    };

    // Mode Mapping for CryptoJS
    const getCryptoMode = (modeStr) => {
        switch (modeStr) {
            case 'CBC': return CryptoJS.mode.CBC;
            case 'CFB': return CryptoJS.mode.CFB;
            case 'ECB': return CryptoJS.mode.ECB;
            default: return CryptoJS.mode.CBC;
        }
    };

    // Key Transformation: Transform user password to fixed-size key
    // Using SHA-256 and truncating to match the required bits (128, 192, 256)
    const deriveKey = (password, bits) => {
        // Hash the password
        const hash = CryptoJS.SHA256(password).toString(CryptoJS.enc.Hex);
        // Calculate number of hex characters needed (4 bits per hex char)
        // 128 bits = 32 hex chars
        // 192 bits = 48 hex chars
        // 256 bits = 64 hex chars
        const hexChars = bits / 4;
        const truncatedHash = hash.substring(0, hexChars);
        return CryptoJS.enc.Hex.parse(truncatedHash);
    };

    // Main Action Event Listener
    actionBtn.addEventListener('click', () => {
        const input = inputText.value.trim();
        const keyStr = secretKey.value;
        const operation = getRadioValue('operation');
        const modeStr = cipherMode.value;
        const keyBits = parseInt(getRadioValue('keyLength'), 10);

        if (!input) {
            alert('Please provide input text.');
            return;
        }
        if (!keyStr) {
            alert('Secret Key cannot be empty!');
            return;
        }

        try {
            const key = deriveKey(keyStr, keyBits);
            const mode = getCryptoMode(modeStr);
            const options = { mode: mode, padding: CryptoJS.pad.Pkcs7 };

            let result = '';

            if (operation === 'encrypt') {
                if (modeStr === 'ECB') {
                    // ECB does not use an IV
                    const encrypted = CryptoJS.AES.encrypt(input, key, options);
                    result = encrypted.ciphertext.toString(CryptoJS.enc.Hex);
                } else {
                    // CBC and CFB require an IV (16 bytes = 128 bits)
                    const iv = CryptoJS.lib.WordArray.random(16);
                    options.iv = iv;
                    const encrypted = CryptoJS.AES.encrypt(input, key, options);
                    // Prepend IV (32 hex characters) to the ciphertext
                    result = iv.toString(CryptoJS.enc.Hex) + encrypted.ciphertext.toString(CryptoJS.enc.Hex);
                }
            } else {
                // Decrypt
                if (modeStr === 'ECB') {
                    const cipherParams = CryptoJS.lib.CipherParams.create({
                        ciphertext: CryptoJS.enc.Hex.parse(input)
                    });
                    const decrypted = CryptoJS.AES.decrypt(cipherParams, key, options);
                    result = decrypted.toString(CryptoJS.enc.Utf8);
                } else {
                    // CBC and CFB
                    if (input.length < 32) throw new Error('Invalid ciphertext format (too short to contain IV).');
                    // Extract IV (first 32 hex chars) and ciphertext (the rest)
                    const ivHex = input.substring(0, 32);
                    const cipherHex = input.substring(32);

                    options.iv = CryptoJS.enc.Hex.parse(ivHex);
                    const cipherParams = CryptoJS.lib.CipherParams.create({
                        ciphertext: CryptoJS.enc.Hex.parse(cipherHex)
                    });

                    const decrypted = CryptoJS.AES.decrypt(cipherParams, key, options);
                    result = decrypted.toString(CryptoJS.enc.Utf8);
                }

                if (!result) {
                    throw new Error('Decryption failed. Incorrect key, mode, or key length?');
                }
            }

            outputText.value = result;

        } catch (error) {
            console.error(error);
            alert('Error during ' + operation + ': ' + error.message);
            outputText.value = '';
        }
    });

    // File Save
    saveBtn.addEventListener('click', () => {
        const textToSave = outputText.value;
        if (!textToSave) {
            alert('No output to save.');
            return;
        }
        const blob = new Blob([textToSave], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        a.download = `aes_output_${timestamp}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    });

    // File Load
    fileInput.addEventListener('change', (event) => {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            inputText.value = e.target.result;
            // Optionally set operation to decrypt when loading a file
            document.querySelector('input[name="operation"][value="decrypt"]').checked = true;
        };
        reader.readAsText(file);
        // Reset input value to allow loading the same file again
        event.target.value = '';
    });

    // Copy to Clipboard
    copyBtn.addEventListener('click', () => {
        if (!outputText.value) return;
        navigator.clipboard.writeText(outputText.value).then(() => {
            const originalHTML = copyBtn.innerHTML;
            copyBtn.innerHTML = 'Copied!';
            setTimeout(() => { copyBtn.innerHTML = originalHTML; }, 2000);
        }).catch(err => {
            console.error('Failed to copy', err);
            alert('Failed to copy to clipboard.');
        });
    });
});
