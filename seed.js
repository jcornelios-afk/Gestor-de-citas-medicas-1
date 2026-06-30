const { initializeApp } = require('firebase/app');
const { getFirestore, collection, doc, setDoc, deleteDoc, getDocs } = require('firebase/firestore');
const { getAuth, createUserWithEmailAndPassword } = require('firebase/auth');

const firebaseConfig = {
  apiKey: "AIzaSyDN43rzcdZRKswJj0D2V8pmHdHeb8nlX-4",
  authDomain: "gestor-de-citas-medicas-1.firebaseapp.com",
  projectId: "gestor-de-citas-medicas-1",
  storageBucket: "gestor-de-citas-medicas-1.firebasestorage.app",
  messagingSenderId: "163932219171",
  appId: "1:163932219171:web:ab046c6ea58b91a6084e96"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

async function seed() {
  // ============ CREAR USUARIOS ============
  console.log('--- Creando usuarios ---');
  const usuarios = [
    { email: 'marcos.ramirez@email.com', password: 'marcos2026' },
    { email: 'maria.lopez@email.com', password: 'maria2026' }
  ];

  for (const user of usuarios) {
    try {
      const cred = await createUserWithEmailAndPassword(auth, user.email, user.password);
      console.log('Usuario creado:', user.email);
    } catch (err) {
      if (err.code === 'auth/email-already-in-use') {
        console.log('Ya existe:', user.email);
      } else {
        console.error('Error:', err.message);
      }
    }
  }

  console.log('Usuarios listos');
}

seed().catch(err => console.error('Error:', err));