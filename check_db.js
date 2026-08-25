import { initializeApp } from 'firebase/app';
import { getFirestore, doc, getDoc } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAHwOWQhrP7yyHUxJIs1iFA8T4u2oy-ATE",
  authDomain: "portifolio-968ff.firebaseapp.com",
  projectId: "portifolio-968ff",
  storageBucket: "portifolio-968ff.firebasestorage.app"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function check() {
  const docRef = doc(db, 'portfolio_content', 'general');
  const snap = await getDoc(docRef);
  if (snap.exists()) {
    console.log("DATA:", snap.data());
  } else {
    console.log("No general document");
  }
}
check().catch(console.error);
