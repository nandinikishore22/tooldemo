// Questions shown on the page and in the FAQPage schema. Keep answers true to the Krypt app.
export const FAQS = [
  {
    q: 'How do I encrypt a file with someone’s SSH public key?',
    a: 'Add their ssh-rsa public key in the Team Keys tab, open Encrypt, pick them as the recipient, then paste text or choose a file and select Encrypt secret. Send the resulting .encrypted.txt file over any channel. Only their matching private key can decrypt it.',
  },
  {
    q: 'Is my secret uploaded to a server?',
    a: 'No. Krypt runs entirely in your browser with the Web Crypto API. Text, files and keys stay in the tab. There is no backend, no upload and no API call.',
  },
  {
    q: 'Is it safe to send the encrypted file over Slack or email?',
    a: 'Yes. The file can only be opened with the recipient’s private key, so it is safe to send over chat, email or a ticket. Confirm the recipient’s key fingerprint with them directly before you send it.',
  },
  {
    q: 'What encryption does Krypt use?',
    a: 'Hybrid encryption. A new random AES-256-GCM key encrypts the content, and that key is encrypted with the recipient’s RSA public key using RSA-OAEP with SHA-256. Sender details are bound as authenticated data, so any change to the file makes decryption fail.',
  },
  {
    q: 'Which key formats are supported?',
    a: 'Public keys in OpenSSH ssh-rsa format, the kind found in ~/.ssh/id_rsa.pub. For decryption you can use your Krypt vault key, or paste an unencrypted OpenSSH or PKCS#8 RSA private key. You can also create a new RSA 2048-bit key pair in the browser.',
  },
  {
    q: 'What can I encrypt?',
    a: 'Passwords, API keys, tokens, database URLs and other text, or files such as .env, .txt, .json, .jks and .keystore.',
  },
  {
    q: 'Where is my private key stored?',
    a: 'In a vault in your browser, encrypted with your vault password using PBKDF2-SHA-256 at 600,000 iterations. It is held in memory only while unlocked and is cleared when you lock or refresh. You can back it up as a ZIP file and restore it on another browser.',
  },
  {
    q: 'Do I need an account?',
    a: 'No. There is no sign-up. You need a modern browser. Passkey approval with Windows Hello or Touch ID is optional and works over HTTPS or on localhost.',
  },
]
