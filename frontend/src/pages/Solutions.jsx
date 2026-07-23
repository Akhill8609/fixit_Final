import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";
import DiagnosisTool from "../components/solutions/DiagnosisTool";

function Solutions() {
  return (
    <div className="min-h-screen flex flex-col bg-[#fcf8f2]">
      <Navbar />

      <div className="flex-grow flex flex-col items-center justify-center py-24 px-8 text-center max-w-5xl mx-auto">
        <span className="text-[10px] uppercase font-bold tracking-[0.25em] text-primary mb-4">How It Works</span>
        <h1 className="font-luxury text-5xl md:text-7xl font-black tracking-tight mb-8 text-black">
          The right professional for every <span className="text-accent">home problem.</span>
        </h1>
        <p className="text-xl md:text-2xl text-black/60 mb-16 max-w-3xl">
          Using advanced AI image recognition, we instantly diagnose your home repair needs and dispatch verified, top-rated technicians directly to your door.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full text-left">
          <div className="bg-white p-10 rounded-none border border-border/60 hover:border-black/30 transition">
            <div className="w-16 h-16 bg-black text-white rounded-none flex items-center justify-center text-2xl font-bold mb-6">
              1
            </div>
            <h3 className="font-luxury text-xl font-black mb-4 text-black">Snap a Photo</h3>
            <p className="text-black/60 leading-relaxed">
              Don't know what's wrong? Just point your camera. Our AI analyzes the issue—whether it's a leaky pipe or faulty wiring.
            </p>
          </div>

          <div className="bg-white p-10 rounded-none border border-border/60 hover:border-black/30 transition">
            <div className="w-16 h-16 bg-black text-white rounded-none flex items-center justify-center text-2xl font-bold mb-6">
              2
            </div>
            <h3 className="font-luxury text-xl font-black mb-4 text-black">Instant Quote</h3>
            <p className="text-black/60 leading-relaxed">
              Get an immediate, transparent estimate for the repair cost. No hidden fees or surprise charges when the pro arrives.
            </p>
          </div>

          <div className="bg-white p-10 rounded-none border border-border/60 hover:border-black/30 transition">
            <div className="w-16 h-16 bg-black text-white rounded-none flex items-center justify-center text-2xl font-bold mb-6">
              3
            </div>
            <h3 className="font-luxury text-xl font-black mb-4 text-black">Job Done</h3>
            <p className="text-black/60 leading-relaxed">
              A background-checked, specialized technician arrives on time to fix the issue efficiently and effectively.
            </p>
          </div>
        </div>
      </div>

      <DiagnosisTool />

      <Footer />
    </div>
  );
}

export default Solutions;
