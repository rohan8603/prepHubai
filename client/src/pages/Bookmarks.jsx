import { useState } from "react";
import { Link } from "react-router-dom";
import { subjects } from "../data/data";

function Bookmarks() {
  const [ids, setIds] = useState(() => JSON.parse(localStorage.getItem("bookmarks")) || []);
  const remove = (id) => {
    const next = ids.filter((x) => x !== id);
    setIds(next);
    localStorage.setItem("bookmarks", JSON.stringify(next));
  };
  const saved = subjects.filter((s) => ids.includes(String(s.id)));
  return (
    <div className="space-y-4">
      <h1 className="text-4xl font-extrabold">Bookmarks</h1>
      {!saved.length && <p>No bookmarks yet. <Link className="underline" to="/universities">Find a subject</Link></p>}
      {saved.map((s) => (
        <div key={s.id} className="bg-white rounded-2xl border p-5 flex justify-between gap-3">
          <Link className="font-bold" to={`/subject/${s.id}`}>{s.name}</Link>
          <button className="text-red-600" onClick={() => remove(String(s.id))}>Remove</button>
        </div>
      ))}
    </div>
  );
}

export default Bookmarks;
