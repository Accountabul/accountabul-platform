'use client'
import React, { useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";

interface Project {
  title: string;
  description: string;
  url: string;
  color: string;
}

interface ProjectCardProps {
  project: Project;
  isActive: boolean;
  onMouseEnter: () => void;
}

interface NavigationProps {
  currentIndex: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
}

const projects: Project[] = [
  {
    title: "Crystal Pavilion",
    description:
      "A modern cultural center featuring innovative glass architecture",
    url: "/projects/crystal",
    color: "from-blue-400 to-indigo-400",
  },
  {
    title: "Skybridge Towers",
    description: "Connected high-rise development with spectacular city views",
    url: "/projects/skybridge",
    color: "from-emerald-400 to-teal-400",
  },
  {
    title: "Desert Mirage",
    description:
      "Sustainable residential complex inspired by desert landscapes",
    url: "https:/www.google.com",
    color: "from-orange-400 to-amber-400",
  },
  {
    title: "Ocean Archive",
    description:
      "Maritime research facility with advanced preservation technology",
    url: "/projects/ocean",
    color: "from-cyan-400 to-sky-400",
  },
  {
    title: "Forest Retreat",
    description:
      "Eco-friendly residential development nestled in natural surroundings",
    url: "/projects/forest",
    color: "from-green-400 to-emerald-400",
  },
  {
    title: "Forest Retreat",
    description:
      "Eco-friendly residential development nestled in natural surroundings",
    url: "/projects/forest",
    color: "from-green-400 to-emerald-400",
  },
];

const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  isActive,
  onMouseEnter,
}) => {
  return (
    <div
      className={`group relative transition-all duration-700 ease-out
                  ${isActive ? "w-3/5" : "w-1/5 cursor-pointer"}
                  hover:w-2/5
                  md:h-screen h-[50vh]
                  sm:min-w-[100px]`}
      onMouseEnter={onMouseEnter}
    >
      <div
        className={`absolute inset-0 bg-gradient-to-br ${project.color}
                    transition-all duration-700`}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />

        <div className="absolute inset-0 opacity-20">
          <div className="h-full w-full grid grid-cols-6 grid-rows-12">
            {Array.from({ length: 72 }).map((_, i) => (
              <div
                key={i}
                className="border-[0.5px] border-white/20 transition-all duration-500"
                style={{
                  transform: isActive ? "scale(1)" : "scale(0.8)",
                  opacity: isActive ? 1 : 0,
                  transitionDelay: `${i * 20}ms`,
                }}
              />
            ))}
          </div>
        </div>

        <div className="absolute inset-0 flex flex-col justify-between p-4 md:p-8">
          <div
            className={`transition-all duration-500 ${
              isActive ? "opacity-100" : "opacity-0"
            }`}
          />

          <div
            className={`self-center transform transition-all duration-700
                        ${isActive ? "scale-100 opacity-100" : "scale-90 opacity-0"}`}
          >
            <h2 className="text-white text-2xl md:text-5xl font-light mb-3 md:mb-6 text-center">
              {project.title}
            </h2>
            <p className="text-white/80 text-sm md:text-xl mb-3 md:mb-6 text-center max-w-lg hidden md:block">
              {project.description}
            </p>
          </div>

          <div
            className={`transition-all duration-500 
                        ${isActive ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
          >
            <a
              href={project.url}
              className="inline-flex items-center space-x-2 text-white hover:text-white/80 transition-colors"
            >
              <span className="text-xs md:text-sm tracking-wider">Explore Project</span>
              <ArrowUpRight className="w-3 h-3 md:w-4 md:h-4" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

const AdditionalProjectCard: React.FC<{ project: Project }> = ({ project }) => {
  return (
    <div className="group relative overflow-hidden rounded-xl">
      <div className={`h-[300px] w-full bg-gradient-to-br ${project.color}`}>
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute inset-0 p-6 flex flex-col justify-between">
          <h3 className="text-white text-2xl font-light">{project.title}</h3>
          <div>
            <p className="text-white/80 mb-4">{project.description}</p>
            <a
              href={project.url}
              className="inline-flex items-center space-x-2 text-white hover:text-white/80 transition-colors"
            >
              <span className="text-sm tracking-wider">Explore Project</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

const Navigation: React.FC<NavigationProps> = ({
  currentIndex,
  total,
  onPrev,
  onNext,
}) => {
  return (
    <div
      className="fixed bottom-4 md:bottom-8 left-1/2 transform -translate-x-1/2 z-50 
                  bg-white/10 backdrop-blur-md rounded-full px-3 md:px-4 py-1 md:py-2"
    >
      <div className="flex items-center space-x-2 md:space-x-4">
        <button
          onClick={onPrev}
          className="p-1 md:p-2 text-white/70 hover:text-white transition-colors"
          disabled={currentIndex === 0}
        >
          <ChevronLeft className="w-4 h-4 md:w-5 md:h-5" />
        </button>

        <div className="text-white/90 font-light text-sm md:text-base">
          {currentIndex + 1} / {Math.min(total, 5)}
        </div>

        <button
          onClick={onNext}
          className="p-1 md:p-2 text-white/70 hover:text-white transition-colors"
          disabled={currentIndex === Math.min(total - 1, 4)}
        >
          <ChevronRight className="w-4 h-4 md:w-5 md:h-5" />
        </button>
      </div>
    </div>
  );
};

const ArchitectureGallery: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const mainProjects = projects.slice(0, 5);
  const additionalProjects = projects.slice(5);

  return (
    <div className="relative bg-black">
      <div className=" absolute top-8 md:top-20 left-4 md:left-8 z-50 text-white">
        <h1 className="text-xl md:text-3xl font-light mb-1 md:mb-2">Featured Projects</h1>
        <div className="text-sm md:text-base text-white/70">Architectural Excellence</div>
      </div>

      <div className=" absolute top-8 md:top-20 right-4 md:right-8 z-50 text-white/70">
        <div className="text-xs md:text-sm tracking-wider">
          {String(activeIndex + 1).padStart(2, "0")} /{" "}
          {String(Math.min(projects.length, 5)).padStart(2, "0")}
        </div>
      </div>

      <div className="flex h-[50vh] md:h-screen overflow-x-auto">
        {mainProjects.map((project, index) => (
          <ProjectCard
            key={project.title}
            project={project}
            isActive={index === activeIndex}
            onMouseEnter={() => setActiveIndex(index)}
          />
        ))}
      </div>

      {additionalProjects.length > 0 && (
        <div className="px-4 md:px-8 py-16 md:py-24 bg-neutral-950">
          <h2 className="text-2xl md:text-4xl font-light text-white mb-8 md:mb-12">More Projects</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {additionalProjects.map((project) => (
              <AdditionalProjectCard key={project.title} project={project} />
            ))}
          </div>
        </div>
      )}

      <Navigation
        currentIndex={activeIndex}
        total={projects.length}
        onPrev={() => setActiveIndex((prev) => Math.max(0, prev - 1))}
        onNext={() => setActiveIndex((prev) => Math.min(4, prev + 1))}
      />
    </div>
  );
};

export default ArchitectureGallery;