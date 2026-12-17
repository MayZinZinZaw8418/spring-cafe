
import { initializeApp } from
"https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";

import {
    getFirestore,
    collection,
    addDoc,
    serverTimestamp
} from
"https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

import {
    getAuth,
    signInAnonymously
} from
"https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

const firebaseConfig = {
    apiKey: "AIzaSyDkpewiiYvrKNCyByYGA7i2fCN7DKinblw",
    authDomain: "spring-cafe-58200.firebaseapp.com",
    projectId: "spring-cafe-58200",
    storageBucket: "spring-cafe-58200.firebasestorage.app",
    messagingSenderId: "761622193786",
    appId: "1:761622193786:web:e309241c34f5900147bdc3",
    measurementId: "G-CKEPTZ9RWK"
};

const app = initializeApp(firebaseConfig);

const db = getFirestore(app);

const auth = getAuth(app);

window.sendOrderToFirebase = async function(order) {

    await auth.authStateReady();

    if (!auth.currentUser) {
        await signInAnonymously(auth);
    }

    const docRef = await addDoc(
        collection(db, "orders"),
        {
            ...order,
            customerId: auth.currentUser.uid,
            status: "New Order",
            createdAt: serverTimestamp()
        }
    );

    return docRef.id;
};

export { db, auth };

console.log("Firebase initialized successfully!");
