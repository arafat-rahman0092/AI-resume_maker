import { useState } from "react";
import { HiMail, HiChatAlt2, HiCheckCircle } from "react-icons/hi";

export default function Contact() {
  const [sent, setSent] = useState(false);
  const handleSubmit = (event) => { event.preventDefault(); setSent(true); event.currentTarget.reset(); };
  return <section className="page-section"><div className="container contact-layout"><div><div className="page-intro compact"><span className="eyebrow">Contact us</span><h1>How can we <em>help?</em></h1><p>Have a question about ResumeAI or need help with your account? Send us a message.</p></div><div className="contact-details"><div><HiMail/><span><b>Email us</b>support@resumeai.example</span></div><div><HiChatAlt2/><span><b>Typical response time</b>Within one business day</span></div></div></div><form className="contact-form" onSubmit={handleSubmit}><label>Name<input required name="name" placeholder="Your name" /></label><label>Email<input required type="email" name="email" placeholder="you@example.com" /></label><label>Message<textarea required name="message" rows="5" placeholder="Tell us how we can help" /></label>{sent && <p className="form-success"><HiCheckCircle /> Thanks—your message has been sent.</p>}<button className="button button-primary" type="submit">Send message</button></form></div></section>;
}
