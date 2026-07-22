import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";
import DiagnosisTool from "../components/solutions/DiagnosisTool";

function Solutions() {
  return (
    <div className="min-h-screen flex flex-col bg-[#fcf8f2] text-gray-900 font-sans">
      <Navbar />
      
      <div className="flex-grow flex flex-col items-center justify-center py-24 px-8 text-center max-w-5xl mx-auto">
        <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-8">
          The right professional for every <span className="text-amber-500">home problem.</span>
        </h1>
        <p className="text-xl md:text-2xl text-gray-600 mb-16 max-w-3xl">
          Using advanced AI image recognition, we instantly diagnose your home repair needs and dispatch verified, top-rated technicians directly to your door.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full text-left">
          <div className="bg-white p-10 rounded-[2rem] shadow-sm border border-gray-100 hover:shadow-lg transition">
            <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center text-amber-500 text-2xl font-bold mb-6">
              1
            </div>
            <h3 className="text-2xl font-bold mb-4">Snap a Photo</h3>
            <p className="text-gray-600 leading-relaxed">
              Don't know what's wrong? Just point your camera. Our AI analyzes the issue—whether it's a leaky pipe or faulty wiring.
            </p>
          </div>
          
          <div className="bg-white p-10 rounded-[2rem] shadow-sm border border-gray-100 hover:shadow-lg transition">
            <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center text-amber-500 text-2xl font-bold mb-6">
              2
            </div>
            <h3 className="text-2xl font-bold mb-4">Instant Quote</h3>
            <p className="text-gray-600 leading-relaxed">
              Get an immediate, transparent estimate for the repair cost. No hidden fees or surprise charges when the pro arrives.
            </p>
          </div>

          <div className="bg-white p-10 rounded-[2rem] shadow-sm border border-gray-100 hover:shadow-lg transition">
            <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center text-amber-500 text-2xl font-bold mb-6">
              3
            </div>
            <h3 className="text-2xl font-bold mb-4">Job Done</h3>
            <p className="text-gray-600 leading-relaxed">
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
