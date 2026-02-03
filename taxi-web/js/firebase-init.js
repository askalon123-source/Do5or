const firebaseConfig = {
    apiKey: "AIzaSyDRVWRRJe0fYc2f1dE5jTEiTSuj3flhBCs",
  authDomain: "taxid050r.firebaseapp.com",
  databaseURL: "https://taxid050r-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "taxid050r",
  storageBucket: "taxid050r.firebasestorage.app",
  messagingSenderId: "373345450829",
  appId: "1:373345450829:web:0bcf2785d175b8a3109504"
};

firebase.initializeApp(firebaseConfig);

const auth = firebase.auth();
const db = firebase.database();
