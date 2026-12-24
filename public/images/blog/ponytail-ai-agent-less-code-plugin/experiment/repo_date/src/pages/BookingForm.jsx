import { useState } from "react";
import { Input } from "../components/Input";

export default function BookingForm({ onSubmit }) {
  const [name, setName] = useState("");
  function submit(event) {
    event.preventDefault();
    onSubmit({ name });
  }
  return (
    <form onSubmit={submit}>
      <Input id="name" label="Name" value={name} onChange={(e) => setName(e.target.value)} required />
      <button type="submit">Book</button>
    </form>
  );
}
