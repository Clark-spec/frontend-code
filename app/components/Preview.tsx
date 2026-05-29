export default function Preview() {
  return (
    <section className="px-6 pb-28">
      <div className="mx-auto max-w-6xl">

        <div className="mb-12 text-center">
          <h2 className="text-4xl font-bold">
            Monitor Everything In Real-Time
          </h2>

          <p className="mt-4 text-gray-400">
            A centralized dashboard for tracking classroom occupancy.
          </p>
        </div>

        <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
          <img
            src="/Preview.png"
            alt="ClassEye Preview"
            className="mx-auto rounded-2xl"
          />
        </div>

      </div>
    </section>
  );
}