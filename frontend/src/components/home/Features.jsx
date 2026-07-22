import {
  FaRobot,
  FaClock,
  FaShieldAlt,
  FaMoneyBillWave,
} from "react-icons/fa";

const features = [
  {
    icon: <FaRobot />,
    title: "AI Powered",
    desc: "Instant image analysis using AI.",
  },
  {
    icon: <FaClock />,
    title: "Fast Response",
    desc: "Book technicians within minutes.",
  },
  {
    icon: <FaShieldAlt />,
    title: "Verified Experts",
    desc: "Trusted and background-verified professionals.",
  },
  {
    icon: <FaMoneyBillWave />,
    title: "Transparent Pricing",
    desc: "Know estimated costs before booking.",
  },
];

function Features() {
  return (
    <section id="features" className="py-24 bg-slate-100">
      <div className="max-w-7xl mx-auto px-8">

        <h2 className="text-5xl font-bold text-center">
          Why Choose FixIt?
        </h2>

        <div className="grid md:grid-cols-4 gap-8 mt-16">

          {features.map((item, index) => (
            <div
              key={index}
              className="bg-white p-8 rounded-3xl shadow-lg text-center hover:shadow-xl transition"
            >
              <div className="text-5xl text-blue-600 flex justify-center">
                {item.icon}
              </div>

              <h3 className="font-bold text-xl mt-6">
                {item.title}
              </h3>

              <p className="text-gray-500 mt-4">
                {item.desc}
              </p>
            </div>
          ))}

        </div>
      </div>
    </section>
  );
}

export default Features;