import { useEffect, useState } from "react";
import { onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import { collection, getDocs } from "firebase/firestore";
import { auth, db } from "../firebase";

const UPI_ID = "Q022824674@ybl";

export default function Papers() {
  const [user, setUser] = useState(null);
  const [papers, setPapers] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => onAuthStateChanged(auth, async (u) => {
    setUser(u);
    setPapers([]);
    setMessage("");
    if (!u) return;
    try {
      const snap = await getDocs(collection(db, "papers"));
      setPapers(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (e) {
      setMessage(e.code === "permission-denied" ? "locked" : `Error: ${e.code}`);
    }
  }), []);

  const login = () =>
    signInWithPopup(auth, new GoogleAuthProvider()).catch((e) => alert(e.code));

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Previous Year Papers</h2>

      <button
        className="bg-blue-600 text-white px-4 py-2 rounded"
        onClick={user ? () => signOut(auth) : login}
      >
        {user ? "Logout" : "Google se Login"}
      </button>

      {message && message !== "locked" && <p className="my-4">{message}</p>}

      {user && message === "locked" && (
        <div className="my-4 max-w-md bg-white rounded-xl p-6 shadow">
          <h3 className="text-xl font-bold">Papers kholne ke liye ₹100 pay karo</h3>
          <img src="/upi-qr.jpeg" alt="UPI QR code" className="w-56 my-4" />
          <p>UPI ID: <b>{UPI_ID}</b></p>
          <a
            className="inline-block my-3 bg-green-600 text-white px-4 py-2 rounded"
            href={`upi://pay?pa=${UPI_ID}&pn=PrepHub&am=100&cu=INR`}
          >
            Phone se ₹100 pay karo
          </a>
          <p>Payment ke baad screenshot ke saath ye UID bhejo:</p>
          <p className="font-mono break-all select-all">{user.uid}</p>
        </div>
      )}

      <ul>
        {papers.map((p) => (
          <li key={p.id}>
            <a className="text-blue-600 underline" href={p.link} target="_blank" rel="noreferrer">
              {p.subject} - {p.year}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}