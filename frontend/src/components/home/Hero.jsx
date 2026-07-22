import { motion } from "framer-motion";
import { FaPhoneAlt } from "react-icons/fa";

function Hero() {
  return (
    <section className="bg-[#fcf8f2] min-h-screen flex items-center pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-8 grid lg:grid-cols-2 gap-16 items-center">

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-block bg-orange-100 text-orange-800 px-5 py-2 rounded-full text-sm font-bold mb-8">
            <span className="text-orange-500 mr-2">•</span> AI-Powered Home Maintenance
          </div>

          <h1 className="text-6xl md:text-8xl font-black text-gray-900 leading-[1.1] tracking-tight">
            Fix your home.<br />
            <span className="text-amber-500">Hire professionals.</span><br />
            Today.
          </h1>

          <p className="text-gray-600 text-xl md:text-2xl mt-8 max-w-xl font-medium leading-relaxed">
            India's first Agentic AI platform for home repair — matching the right professional to your exact problem in minutes, via App or Web.
          </p>

          <div className="flex gap-4 mt-10">
            <button className="bg-amber-500 text-white px-8 py-4 rounded-full font-bold text-lg flex items-center gap-2 hover:bg-amber-600 transition shadow-md">
              Get Started Free <span className="ml-2">→</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4 mt-12 text-sm font-semibold text-gray-500">
            <span>10K+ Repairs Done</span>
            <span className="w-1 h-1 bg-gray-400 rounded-full"></span>
            <span>98% Accuracy</span>
            <span className="w-1 h-1 bg-gray-400 rounded-full"></span>
            <span>Verified Professionals</span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="flex justify-center lg:justify-end relative"
        >
          {/* Phone Mockup Simulation */}
          <div className="bg-gray-900 rounded-[3rem] p-4 shadow-2xl w-[320px] md:w-[380px] h-[650px] relative border-[8px] border-gray-900">
            <div className="bg-[#fcf8f2] w-full h-full rounded-[2rem] overflow-hidden flex flex-col">
              
              {/* App Header */}
              <div className="bg-amber-500 text-white p-6 pb-8 rounded-b-3xl">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 bg-gray-900 rounded-full flex items-center justify-center font-bold text-white">
                    AI
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">FIXIT Assistant</h3>
                    <p className="text-xs opacity-90">Analyzing issue...</p>
                  </div>
                </div>
              </div>

              {/* Chat Interface */}
              <div className="flex-grow p-4 flex flex-col gap-4 bg-gray-50">
                <div className="bg-white p-4 rounded-2xl rounded-tl-sm shadow-sm border border-gray-100 max-w-[85%]">
                  <p className="text-sm font-bold mb-1">🛠️ Plumber found near you!</p>
                  <p className="text-xs text-gray-500">Pipe Leak Repair — ₹850</p>
                  <p className="text-xs text-gray-400 mt-1">📍 1.2 km away • Can arrive in 20 mins</p>
                </div>
                
                <div className="bg-green-100 text-green-800 p-3 rounded-2xl rounded-tr-sm self-end max-w-[75%] text-sm font-medium">
                  Yes, book them! ✅
                </div>

                <div className="bg-white p-4 rounded-2xl rounded-tl-sm shadow-sm border border-gray-100 max-w-[85%] mt-2">
                  <p className="text-sm font-bold text-green-600 mb-1">✅ Confirmed! Here's your OTP:</p>
                  <p className="text-2xl font-black text-amber-500 tracking-widest my-2">9 1 4 2</p>
                  <p className="text-xs text-gray-500">Share this with the pro</p>
                </div>
              </div>
              
              {/* Input Area */}
              <div className="p-4 bg-white border-t border-gray-100">
                <div className="bg-gray-100 rounded-full py-3 px-4 text-sm text-gray-400 flex items-center justify-between">
                  <span>Type a message...</span>
                  <FaPhoneAlt className="text-amber-500" />
                </div>
              </div>

            </div>

            {/* Floating Element */}
            <div className="absolute right-[-40px] top-1/4 bg-white px-4 py-3 rounded-full shadow-lg border border-gray-100 flex items-center gap-2 font-bold text-sm">
              <FaPhoneAlt className="text-amber-500" />
              Voice + SMS
            </div>
            
            <div className="absolute left-[-30px] bottom-1/4 bg-white px-4 py-3 rounded-full shadow-lg border border-gray-100 flex items-center gap-2 font-bold text-sm">
              <span className="text-green-500 text-lg">💬</span>
              WhatsApp Ready
            </div>
          </div>
        </motion.div>

      </div>
    </section>
  );
}

export default Hero;