import { useEffect, useState } from "react";
import { testBoom } from "../api";

export default function Home() {
  const [message, setMessage] = useState("");

  useEffect(() => {
    testBoom().then((res) => setMessage(res.data.message));
  }, []);

  return (
    <div>
      <h1>Home Page</h1>
      <p>Backend says: {message}</p>
    </div>
  );
}
