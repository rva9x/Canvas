/* The conversation (#brief): a toy seller sends a photo of her $2 duck and asks 2mv for a video people
   want to share; 2mv answers "On it." The two spots are empty: the duck that travels down the page lands
   in the photo, the brain (the purple figure) next to the answer. */
import { Arrow } from '../components/icons';

export default function Brief() {
  return (
    <section id="brief" className="situation" data-story="chat">
      <div className="briefWrap">
        <div className="chatScene">
          <h2>
            <span>Can 2mv use the same playbook</span> to make this $2 duck go viral?
          </h2>
          <div className="messagePair">
            <div className="sellerAsks">
              <div className="sellerThread">
                <div className="chatQuestion">
                  <div className="chatPhoto" role="img" aria-label="duck.jpg, a yellow rubber duck">
                    <i className="duckSpot" />
                  </div>
                  <p>My product looks great on camera, but people scroll right past it.</p>
                </div>
                <p className="chatRequest">Can 2mv make a video people want to share?</p>
              </div>{' '}
              <span className="sellerFace" role="img" aria-label="Toy seller" />
            </div>
            <div className="studioReplies">
              <i className="purpleSpot" role="img" aria-label="2mv" />
              <p>On it.</p>
            </div>
          </div>{' '}
          <a href="#team" className="hire">
            Meet Your Viral Team <Arrow />
          </a>
        </div>
      </div>
    </section>
  );
}
