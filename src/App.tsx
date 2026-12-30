import { useLayoutEffect } from 'react';
import { engine } from './engine/handle';
import { startSite } from './engine/site.js';
import Nav from './sections/Nav';
import Hero from './sections/Hero';
import LandingTeam from './sections/LandingTeam';
import Traveler from './sections/Traveler';
import Story from './sections/story/Story';
import Stops from './sections/story/Stops';
import ScreenLinks from './sections/story/ScreenLinks';
import Flow from './sections/story/Flow';
import Meet from './sections/story/Meet';
import Ours from './sections/story/Ours';
import Audience from './sections/story/AudienceTimeline';
import TemplateRow from './sections/story/TemplateRow';
import Proof from './sections/Proof';
import Brief from './sections/Brief';
import Team from './sections/Team';
import Tour from './sections/Tour';
import Premiere from './sections/Premiere';
import LiveCanvas from './sections/LiveCanvas';
import Cases from './sections/Cases';
import Uses from './sections/Uses';
import WeeksHours from './sections/WeeksHours';
import Versus from './sections/Versus';
import Templates from './sections/Templates';
import Why from './sections/Why';
import Closing from './sections/Closing';
import Footer from './sections/Footer';

/* The page, top to bottom. Each screen is a component in src/sections; its words and lists are in src/data/site.ts.
   Once React has drawn the page, the scroll engine (src/engine/site.js) brings the long scroll scenes to life:
   the team walking in, the five rooms, the film landing on the canvas board. It finds its parts by class name,
   so the screens it drives are plain markup with no state of their own. The screens that change by themselves
   (the live canvas, use cases, one video many uses, the comparison) keep their state in React. */
export default function App() {
  useLayoutEffect(() => {
    const site = startSite();
    engine.current = site;
    dispatchEvent(new Event('resize'));        /* the engine measures the page once every screen is in */
    return () => {
      engine.current = null;
      site.stop();
    };
  }, []);
  return (
    <div className={import.meta.env.DEV ? 'site journey withStory' : 'site journey'}>
      {/* first of all: its frame callback has to run before those of the screens */}
      {import.meta.env.DEV && <Stops />}
      <Nav />
      <main>
        <Hero />
        <LandingTeam />
        <Traveler />
        {import.meta.env.DEV && <Story />}
        <Proof />
        <Brief />
        <Team />
        <Tour />
        {import.meta.env.DEV && <Flow />}
        {import.meta.env.DEV && <Meet />}
        {import.meta.env.DEV && <TemplateRow />}
        {import.meta.env.DEV && <Ours />}
        {import.meta.env.DEV && <Audience />}
        {/* after the screens it joins: its frame callback has the last word on where their things are */}
        {import.meta.env.DEV && <ScreenLinks />}
        <Premiere />
        <LiveCanvas />
        <Cases />
        <Uses />
        <WeeksHours />
        <Versus />
        <Templates />
        <Why />
        <Closing />
        <Footer />
      </main>
    </div>
  );
}
