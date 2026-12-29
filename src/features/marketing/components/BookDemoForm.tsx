"use client";

import { FormEvent, useState } from "react";

export function BookDemoForm() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [businessType, setBusinessType] = useState("Bakery");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    setSubmitted(true);
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="demo-name"
          className="text-[0.78rem] font-medium text-[#cdd2dc]"
        >
          Your name
        </label>
        <input
          id="demo-name"
          name="name"
          type="text"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (submitted) setSubmitted(false);
          }}
          required
          className="h-10 w-full rounded-md border border-[#2c313d] bg-[#1a1e26] px-3.5 text-[0.86rem] text-white outline-none transition-colors focus:border-[#e5b84b]"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="demo-phone"
          className="text-[0.78rem] font-medium text-[#cdd2dc]"
        >
          Phone number
        </label>
        <input
          id="demo-phone"
          name="phone"
          type="tel"
          value={phone}
          onChange={(e) => {
            setPhone(e.target.value);
            if (submitted) setSubmitted(false);
          }}
          required
          className="h-10 w-full rounded-md border border-[#2c313d] bg-[#1a1e26] px-3.5 text-[0.86rem] text-white outline-none transition-colors focus:border-[#e5b84b]"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="demo-type"
          className="text-[0.78rem] font-medium text-[#cdd2dc]"
        >
          Business type
        </label>
        <div className="relative">
          <select
            id="demo-type"
            name="businessType"
            value={businessType}
            onChange={(e) => {
              setBusinessType(e.target.value);
              if (submitted) setSubmitted(false);
            }}
            className="h-10 w-full cursor-pointer appearance-none rounded-md border border-[#2c313d] bg-[#1a1e26] pl-3.5 pr-9 text-[0.86rem] text-white outline-none transition-colors focus:border-[#e5b84b]"
          >
            <option value="Bakery">Bakery</option>
            <option value="Gym">Gym</option>
            <option value="Salon">Salon</option>
            <option value="Other">Other</option>
          </select>
          <svg
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#a9b0bc]"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </div>
      </div>

      <button
        type="submit"
        className="mt-1.5 inline-flex h-[42px] w-full cursor-pointer items-center justify-center rounded-md bg-[#e5b84b] px-5 text-[0.84rem] font-semibold text-[#0f1218] transition-colors hover:bg-[#d8aa3d]"
      >
        Request a call back
      </button>

      {submitted && (
        <p
          className="mt-1 text-[0.82rem] leading-snug text-[#e5b84b]"
          role="status"
        >
          Thanks, {name.trim()}. We&apos;ll call you back at {phone.trim()} about
          your {businessType.toLowerCase()} website.
        </p>
      )}
    </form>
  );
}
