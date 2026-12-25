// The mailbox from the map, drawn flat: on its post, or hung on the wall.
export default function Mailbox({ hung = false }: { hung?: boolean }) {
  return (
    <svg className="mailbox" viewBox={hung ? "8 12 104 70" : "0 0 120 130"} aria-hidden="true">
      {!hung && (
        <>
          <path fill="#6b5140" d="M53 74h15v50H53z" />
          <path fill="#8a6950" d="M53 74h8v50h-8z" />
          <path fill="#a98360" d="M36 121h48v8H36z" />
        </>
      )}
      <path fill="#7c332b" d="M34 16h54c14 0 22 10 22 24v38H34z" />
      <path fill="#a04a3e" d="M12 40c0-14 8-24 21-24s21 10 21 24v38H12z" />
      <path fill="#b65d4e" d="M18 41c0-11 6-18 15-18 6 0 11 3 13 9-14-3-22 3-24 15z" />
      <path fill="#f6edd4" d="m20 50 25-3 2 16-25 3z" />
      <path fill="none" stroke="#a99a7c" strokeWidth="1.5" d="m20 50 14 8 11-11" />
      <path fill="#5a2620" d="M84 20h5v26h-5z" />
      <path fill="#c8604f" d="M89 20h20v12H89z" />
    </svg>
  );
}
