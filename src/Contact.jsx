import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import PageHelmet from './SEO/PageHelmet'; 

function Contact() {
  const [topic, setTopic] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!topic || !message.trim()) {
      alert('Please select a topic and write a message.');
      return;
    }

    const subject = `Cooking Crypto – ${topic}`;
    const body = `Topic: ${topic}\n\nMessage:\n${message.trim()}\n\n---\nSent from CookingCrypto.org Contact Form`;

    const mailtoLink = `mailto:ineedpizzaeveryday@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    window.location.href = mailtoLink;

    setIsSubmitted(true);
    setMessage('');
  };

  return (
    <>
       <PageHelmet />
   

      <div className="app-container">
        {/* Support bar – official Gmail */}
        <div className="support-bar">
          <span>Advertising & partnership cooperation: <a href="mailto:ineedpizzaeveryday@gmail.com">email</a></span>
          <span>•</span>
          <a href="https://buymeacoffee.com/chefloco" target="_blank" rel="noopener noreferrer" className="bmc-link">
            Buy us a coffee – support with fiat
          </a>
        </div>

        <main className="main">
          <div className="content-wrapper">
            <h1>Contact Us</h1>
            <p>We’re happy to hear from you! Whether you have a partnership proposal, questions about presale, need support, or anything else – just let us know.</p>
            <p>All messages go directly to our official email: <strong>ineedpizzaeveryday@gmail.com</strong></p>

            <form className="contact-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="topic">Topic <span className="required">*</span></label>
                <select
                  id="topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  required
                >
                  <option value="" disabled>Select a topic</option>
                  <option value="Partnership / Advertising Cooperation">Partnership / Advertising Cooperation</option>
                  <option value="Presale Token Purchase Inquiry">Presale Token Purchase Inquiry</option>
                  <option value="Support / Technical Question">Support / Technical Question</option>
                  <option value="Bug Report">Bug Report</option>
                  <option value="Feature Suggestion">Feature Suggestion</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="message">Your Message <span className="required">*</span></label>
                <textarea
                  id="message"
                  rows="8"
                  placeholder="Write your message here..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="submit-button">
                Send Message (Opens Email Client)
              </button>

              {isSubmitted && (
                <p className="success-message">
                  Thank you! Your email client should now open with a pre-filled message. If it doesn't, you can copy the details and send manually to ineedpizzaeveryday@gmail.com.
                </p>
              )}
            </form>

            {/* Large back button */}
            <Link to="/" className="big-back-button">
              ← Back to Home
            </Link>
          </div>
        </main>

        {/* Footer */}
        <footer className="footer">
          <Link to="/aboutus">About Us</Link>
          <Link to="/contact">Contact</Link>
          <Link to="#help">Help</Link>
          <Link to="/privacy">Privacy</Link>
        </footer>
        <p>Project started November 04, 2024</p>
      </div>
    </>
  );
}

export default Contact;