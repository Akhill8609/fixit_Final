import { FaBolt, FaTint, FaSnowflake, FaPaintRoller, FaBroom, FaTools } from "react-icons/fa";

const services = [
  {
    icon: <FaBolt className="text-5xl text-yellow-500" />,
    title: "Electrical",
    desc: "Fan, switch, wiring and lighting repairs.",
  },
  {
    icon: <FaTint className="text-5xl text-blue-500" />,
    title: "Plumbing",
    desc: "Leakage, pipes, taps and bathroom fittings.",
  },
  {
    icon: <FaSnowflake className="text-5xl text-cyan-500" />,
    title: "AC Repair",
    desc: "AC installation, gas refill and servicing.",
  },
  {
    icon: <FaPaintRoller className="text-5xl text-pink-500" />,
    title: "Painting",
    desc: "Interior and exterior painting services.",
  },
  {
    icon: <FaBroom className="text-5xl text-green-500" />,
    title: "Cleaning",
    desc: "Deep home and office cleaning solutions.",
  },
  {
    icon: <FaTools className="text-5xl text-orange-500" />,
    title: "Appliance Repair",
    desc: "Washing machine, refrigerator and TV repair.",
  },
];

function Services() {
  return (
    <section id="services" className="py-24 bg-slate-100">
      <div className="max-w-7xl mx-auto px-8">

        <h2 className="text-5xl font-bold text-center">
          Our Services
        </h2>

        <p className="text-center text-gray-500 mt-5">
          Professional home services at your fingertips.
        </p>

        <div className="grid md:grid-cols-3 gap-8 mt-16">

          {services.map((service, index) => (
            <div
              key={index}
              className="bg-white rounded-3xl p-8 shadow-lg hover:-translate-y-2 transition duration-300 text-center"
            >
              <div className="flex justify-center">
                {service.icon}
              </div>

              <h3 className="text-2xl font-bold mt-6">
                {service.title}
              </h3>

              <p className="text-gray-500 mt-4">
                {service.desc}
              </p>
            </div>
          ))}

        </div>

      </div>
    </section>
  );
}

export default Services;