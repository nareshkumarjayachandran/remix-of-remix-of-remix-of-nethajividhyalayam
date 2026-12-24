import DuotoneIcon from "@/components/common/DuotoneIcon";
import StaffBannerAccess from "@/components/common/StaffBannerAccess";
import { useEffect, useState } from "react";
import { Calendar, MapPin, Clock, X, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { fetchPublishedCelebrations, type CelebrationPostRecord } from "@/lib/celebrationPosts";
import PublishedPosterImage from "@/components/celebration/PublishedPosterImage";
import PublishedVideoPlayer from "@/components/celebration/PublishedVideoPlayer";

const events = [
  { title: "Annual Day Celebration", date: "March 15, 2025", time: "9:00 AM - 4:00 PM", location: "School Auditorium", description: "A grand celebration showcasing student talents through performances, awards, and cultural programs. Parents and guests are invited to witness the extraordinary skills of our students across dance, drama, music, and public speaking. Prize distribution ceremony honours outstanding achievements in academics, sports, and extracurricular activities.", image: "/photos/events/annual-day-celebration.jpg", status: "Upcoming" },
  { title: "Science Exhibition", date: "February 20, 2025", time: "10:00 AM - 2:00 PM", location: "Science Lab & Hall", description: "Students present innovative science projects and experiments to judges and parents. From working models to creative experiments, young scientists demonstrate their understanding of scientific concepts through hands-on exhibits.", image: "/photos/events/science-exhibition.jpg", status: "Upcoming" },
  { title: "Sports Day", date: "January 26, 2025", time: "8:00 AM - 5:00 PM", location: "School Ground", description: "Inter-house sports competitions featuring track events, team sports, and prize distribution. Students compete in athletics, relay races, cricket, football, and traditional games, fostering sportsmanship and teamwork.", image: "/photos/events/sports-day.jpg", status: "Completed" },
  { title: "School Annual Picnic", date: "November 15, 2024", time: "8:00 AM - 5:00 PM", location: "Outdoor Venue", description: "A fun-filled outing for students and teachers to relax, play games, and enjoy nature together. Activities include group games, treasure hunts, cultural performances, and a delicious outdoor lunch. A perfect day for bonding and creating lasting memories.", image: "/photos/events/school-annual-picnic.jpg", status: "Completed" },
  { title: "Art & Craft Exhibition", date: "October 20, 2024", time: "10:00 AM - 3:00 PM", location: "School Exhibition Hall", description: "Students display their creative artwork, paintings, handicrafts, clay models, and sculptures for parents and visitors. A showcase of imagination and artistic talent nurtured throughout the academic year.", image: "/photos/events/art-and-craft-exhibition.jpg", status: "Completed" },
  { title: "Teachers' Day Celebration", date: "September 5, 2024", time: "9:00 AM - 12:00 PM", location: "School Auditorium", description: "Students honour their beloved teachers with performances, speeches, and heartfelt gratitude. Senior students take over as teachers for the day, conducting fun classes and activities.", image: "/photos/teachers-day/Teachers_Day_Celebration.jpeg", status: "Completed" },
  { title: "Career Guidance Workshop", date: "August 10, 2024", time: "10:00 AM - 1:00 PM", location: "Seminar Hall", description: "Expert sessions to guide students on career paths, higher education options, and skill development. Professionals from various fields share their experiences and insights to help students make informed decisions about their future.", image: "/photos/events/career-guidance-workshop.jpg", status: "Completed" },
  { title: "Yoga & Wellness Day", date: "June 21, 2024", time: "7:00 AM - 10:00 AM", location: "School Ground", description: "Promoting physical and mental well-being through yoga sessions, meditation, and wellness workshops. Students and staff participate in guided yoga, breathing exercises, and mindfulness activities on International Yoga Day.", image: "/photos/events/yoga-and-wellness-day.jpg", status: "Completed" },
  { title: "Parent-Teacher Meeting", date: "January 10, 2025", time: "10:00 AM - 1:00 PM", location: "Respective Classrooms", description: "Interactive session for parents and teachers to discuss student progress, address concerns, and plan for academic improvement. Individual progress reports are shared with parents.", image: "/photos/events/parent-teacher-meeting.jpg", status: "Completed" },
  { title: "Christmas & Pongal Celebrations", date: "December 22, 2024", time: "9:00 AM - 12:00 PM", location: "School Campus", description: "Festive celebrations with cultural performances, rangoli, and traditional activities. Students participate in carol singing, traditional games, kolam competitions, and enjoy festive treats.", image: "/photos/events/christmas-and-pongal-celebrations.jpg", status: "Completed" },
  { title: "Independence Day Celebration", date: "August 15, 2024", time: "8:00 AM - 11:00 AM", location: "School Ground", description: "Flag hoisting ceremony followed by patriotic performances, speeches, and cultural programs celebrating India's freedom and unity.", image: "/photos/events/independence-day-celebration.jpg", status: "Completed" },
];

const Events = () => {
  const [selectedEvent, setSelectedEvent] = useState<number | null>(null);
  const [studioPosts, setStudioPosts] = useState<CelebrationPostRecord[]>([]);

  useEffect(() => {
    let active = true;
    fetchPublishedCelebrations({ eventsOnly: true })
      .then((rows) => {
        if (active) setStudioPosts(rows);
      })
      .catch(() => {
        // Keep static events visible even if live announcements fail to load
      });
    return () => {
      active = false;
    };
  }, []);

  const openEvent = (index: number) => setSelectedEvent(index);
  const closeEvent = () => setSelectedEvent(null);
  const prevEvent = () => setSelectedEvent((p) => p !== null ? (p - 1 + events.length) % events.length : 0);
  const nextEvent = () => setSelectedEvent((p) => p !== null ? (p + 1) % events.length : 0);

  return (
    <>
      <section className="bg-primary text-primary-foreground py-20">
        <div className="container-custom text-center">
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold mb-4 [text-wrap:balance]">Events</h1>
          <p className="text-base sm:text-lg text-primary-foreground/80 max-w-2xl mx-auto [text-wrap:balance]">Celebrating achievements and creating memories</p>
          <StaffBannerAccess to="/celebration-studio" />
        </div>
      </section>

      <section className="section-padding bg-background">
        <div className="container-custom">
          {studioPosts.length > 0 && (
            <div className="mb-12 space-y-5">
              <h2 className="font-serif text-3xl font-bold text-primary">Latest Celebration Announcements</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {studioPosts.map((post) => {
                  return (
                    <article
                      key={post.id}
                      className="rounded-lg p-4 border border-border bg-card text-card-foreground flex flex-col gap-4"
                    >
                      {post.media_type === 'video' ? <PublishedVideoPlayer postId={post.id} title={post.title} date={post.event_date} branding={post.video_branding} /> : post.banner_path && <PublishedPosterImage postId={post.id} title={post.title} />}
                      <div className="space-y-2">
                        <span
                          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-primary"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          {post.subtitle || "School Celebration"}
                        </span>
                        <h3 className="font-serif text-2xl font-bold">{post.title}</h3>
                        <p className="text-sm text-muted-foreground leading-relaxed">{post.greeting}</p>
                      </div>
                      <div className="flex flex-wrap gap-4 text-xs text-muted-foreground pt-2 border-t border-border">
                        {post.event_date && (
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5" /> {post.event_date}
                          </span>
                        )}
                        {post.event_time && (
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5" /> {post.event_time}
                          </span>
                        )}
                        {post.location && (
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5" /> {post.location}
                          </span>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}
          <h2 className="font-serif text-3xl font-bold text-primary mb-8">School Celebrations & Activities</h2>
          <div className="space-y-8">
            {events.map((event, index) => (
              <div
                key={index}
                className="bg-card rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 flex flex-col md:flex-row animate-fade-up cursor-pointer group"
                style={{ animationDelay: `${index * 0.1}s` }}
                onClick={() => openEvent(index)}
              >
                <div className="md:w-1/3 relative overflow-hidden">
                  <img
                    src={event.image}
                    alt={event.title}
                    className="w-full h-56 md:h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <span className={`absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-bold ${event.status === "Upcoming" ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground"}`}>
                    {event.status}
                  </span>
                </div>
                <div className="md:w-2/3 p-8">
                  <h3 className="font-serif text-2xl font-bold text-primary mb-3 group-hover:text-accent transition-colors">{event.title}</h3>
                  <p className="text-muted-foreground mb-4 line-clamp-2">{event.description}</p>
                  <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-2"><DuotoneIcon icon={Calendar} tone="teal" size="xs" /> {event.date}</span>
                    <span className="flex items-center gap-2"><DuotoneIcon icon={Clock} tone="sky" size="xs" /> {event.time}</span>
                    <span className="flex items-center gap-2"><DuotoneIcon icon={MapPin} tone="emerald" size="xs" /> {event.location}</span>
                  </div>
                  <p className="text-accent text-sm font-semibold mt-4">Click to read more →</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Event Detail Lightbox */}
      {selectedEvent !== null && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in" onClick={closeEvent}>
          <div
            className="bg-background rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-64 md:h-80 overflow-hidden">
              <img
                src={events[selectedEvent].image}
                alt={events[selectedEvent].title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <button onClick={closeEvent} className="absolute top-4 right-4 bg-black/50 text-white rounded-full p-2 hover:bg-black/70 transition-colors" aria-label="Close">
                <X className="h-6 w-6" />
              </button>
              <div className="absolute bottom-4 left-6 right-6">
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold mb-2 ${events[selectedEvent].status === "Upcoming" ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground"}`}>
                  {events[selectedEvent].status}
                </span>
                <h2 className="text-white font-serif text-2xl md:text-3xl font-bold">{events[selectedEvent].title}</h2>
              </div>
            </div>
            <div className="p-6 md:p-8 overflow-y-auto max-h-[40vh]">
              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-6">
                <span className="flex items-center gap-2"><DuotoneIcon icon={Calendar} tone="teal" size="xs" /> {events[selectedEvent].date}</span>
                <span className="flex items-center gap-2"><DuotoneIcon icon={Clock} tone="sky" size="xs" /> {events[selectedEvent].time}</span>
                <span className="flex items-center gap-2"><DuotoneIcon icon={MapPin} tone="emerald" size="xs" /> {events[selectedEvent].location}</span>
              </div>
              <p className="text-foreground text-lg leading-relaxed">{events[selectedEvent].description}</p>
            </div>
            {/* Nav arrows */}
            <div className="flex justify-between p-4 border-t">
              <button onClick={prevEvent} className="flex items-center gap-2 text-accent hover:text-accent/80 font-semibold transition-colors">
                <ChevronLeft className="h-5 w-5" /> Previous
              </button>
              <button onClick={nextEvent} className="flex items-center gap-2 text-accent hover:text-accent/80 font-semibold transition-colors">
                Next <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Events;
