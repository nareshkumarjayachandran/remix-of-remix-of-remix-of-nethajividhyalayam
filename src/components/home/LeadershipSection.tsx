import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";

const teamMembers = [
  {
    name: "Mr. J.J. NARESHKUMAR",
    role: "Chairman",
    image: "/photos/leadership/Mr_JJ_Nareshkumar_Correspondent_Chairman.jpg",
    message:
      "Every child is a lamp waiting to be lit. Our duty is not just to teach, but to ignite.",
  },
  {
    name: "Mrs. P.S. JANANI",
    role: "Principal",
    image: "/photos/leadership/Mrs_PS_Janani_Principal.jpg",
    message:
      "At Nethaji, we don't just teach; we inspire. Every child who enters our school is unique. Our promise is to see that uniqueness, nurture it, and let it shine.",
  },
  {
    name: "Mrs. M. DEVIKALA",
    role: "Vice Principal",
    image: "/photos/leadership/Mrs_M_Devikala_Vice_Principal.jpg",
    message:
      "We are committed to ensuring smooth administration and upholding the values of our institution with dedication and integrity.",
  },
];

const LeadershipSection = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  useEffect(() => {
    if (!isAutoPlaying) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % teamMembers.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [isAutoPlaying]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + teamMembers.length) % teamMembers.length);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % teamMembers.length);
  };

  return (
    <section className="section-padding bg-secondary">
      <div className="container-custom">
        {/* Header */}
        <div className="text-center mb-12">
          <p className="text-accent font-medium mb-2 uppercase tracking-wider text-sm">Meet Our Leaders</p>
          <h2 className="section-title">Leadership & Guidance</h2>
          <p className="section-subtitle">Dedicated professionals guiding our institution towards excellence</p>
        </div>

        {/* Carousel */}
        <div className="relative max-w-4xl mx-auto">
          <div className="overflow-hidden rounded-2xl bg-background shadow-xl">
            <div
              className="flex transition-transform duration-500 ease-in-out"
              style={{ transform: `translateX(-${currentIndex * 100}%)` }}
            >
              {teamMembers.map((member, index) => (
                <div key={member.name} className="w-full flex-shrink-0">
                  <div className="grid md:grid-cols-2">
                    {/* Image */}
                    <div className="group relative h-64 md:h-96 bg-background">
                      <img src={member.image} alt={member.name} className="w-full h-full object-cover transition-opacity duration-300 group-hover:opacity-0 motion-reduce:transition-none" />
                      <img src={member.image} alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 w-full h-full object-contain opacity-0 transition-opacity duration-300 group-hover:opacity-100 motion-reduce:transition-none" />
                    </div>

                    {/* Content */}
                    <div className="p-8 md:p-12 flex flex-col justify-center">
                      <div className="mb-6">
                        <p className="text-accent font-medium uppercase tracking-wider text-sm mb-2">{member.role}</p>
                        <h3 className="text-2xl md:text-3xl font-serif font-bold text-primary">{member.name}</h3>
                      </div>

                      <blockquote className="text-muted-foreground text-lg leading-relaxed italic border-l-4 border-accent pl-4">
                        "{member.message}"
                      </blockquote>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-4 mt-6">
            <Button variant="outline" size="icon" onClick={handlePrev} className="rounded-full">
              <ChevronLeft className="h-5 w-5" />
            </Button>

            {/* Dots */}
            <div className="flex gap-2">
              {teamMembers.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentIndex(index)}
                  className={`w-3 h-3 rounded-full transition-colors ${
                    index === currentIndex ? "bg-accent" : "bg-muted-foreground/30"
                  }`}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>

            <Button
              variant="outline"
              size="icon"
              onClick={() => setIsAutoPlaying(!isAutoPlaying)}
              className="rounded-full"
            >
              {isAutoPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </Button>

            <Button variant="outline" size="icon" onClick={handleNext} className="rounded-full">
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LeadershipSection;
