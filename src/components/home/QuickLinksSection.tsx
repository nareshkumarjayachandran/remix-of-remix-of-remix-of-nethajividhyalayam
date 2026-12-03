import DuotoneIcon, { toneAt } from "@/components/common/DuotoneIcon";
import { Link } from "react-router-dom";
import { GraduationCap, CreditCard, Calendar, Phone } from "lucide-react";

const quickLinks = [
  {
    icon: GraduationCap,
    title: "Admissions",
    description: "Join our school family",
    path: "/admissions",
    color: "orange",
  },
  {
    icon: CreditCard,
    title: "Pay Fees",
    description: "Online fee payment",
    path: "/admissions#fees",
    color: "green",
  },
  {
    icon: Calendar,
    title: "School Calendar",
    description: "View academic calendar",
    path: "/calendar",
    color: "gold",
  },
  {
    icon: Phone,
    title: "Contact Us",
    description: "Get in touch with us",
    path: "/contact",
    color: "navy",
  },
];

const QuickLinksSection = () => {
  return (
    <section aria-label="School shortcuts" className="relative pt-6 pb-8">
      <div className="container-custom !px-12 md:!px-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickLinks.map((item, index) => {
            const content = (
              <div 
                className="home-shortcut h-full p-6 rounded-lg transition-transform duration-300 motion-safe:group-hover:-translate-y-1"
                data-tone={item.color}
              >
                <div className="flex items-start gap-4">
                  <DuotoneIcon icon={item.icon} tone={toneAt(index)} size="sm" />
                  <div className="min-w-0">
                    <h3 className="font-semibold text-lg mb-1">{item.title}</h3>
                    <p className="text-sm">{item.description}</p>
                  </div>
                </div>
              </div>
            );

            if ('external' in item && item.external) {
              return (
                <a
                  key={item.title}
                  href={item.path}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="animate-fade-up"
                >
                  {content}
                </a>
              );
            }

            return (
              <Link
                key={item.title}
                to={item.path}
                className="group rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
              >
                {content}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default QuickLinksSection;
