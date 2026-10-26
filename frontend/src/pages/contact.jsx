import React, { useState } from "react";
import { HiMail, HiChatAlt2, HiCheckCircle } from "react-icons/hi";
import { useLanguage } from "../context/LanguageContext";

export default function Contact() {
  const { lang, t } = useLanguage();
  const [sent, setSent] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    setSent(true);
    event.currentTarget.reset();
  };

  return (
    <section className="page-section">
      <div className="container contact-layout">
        <div>
          <div className="page-intro compact">
            <span className="eyebrow">{t("contact.eyebrow", "Contact us")}</span>
            <h1>
              {t("contact.heading", "How can we")}{" "}
              <em>{t("contact.headingEm", "help?")}</em>
            </h1>
            <p>{t("contact.sub")}</p>
          </div>

          <div className="contact-details">
            <div>
              <HiMail />
              <span>
                <b>{t("contact.emailLabel", "Email us")}</b>
                support@resumeai.example
              </span>
            </div>
            <div>
              <HiChatAlt2 />
              <span>
                <b>{t("contact.respLabel", "Typical response time")}</b>
                {t("contact.respVal", "Within one business day")}
              </span>
            </div>
          </div>
        </div>

        <form className="contact-form" onSubmit={handleSubmit}>
          <label>
            {t("contact.nameLabel", "Name")}
            <input
              required
              name="name"
              placeholder={t("contact.namePlaceholder", "Your name")}
            />
          </label>

          <label>
            {t("contact.emailInputLabel", "Email")}
            <input
              required
              type="email"
              name="email"
              placeholder={t("contact.emailPlaceholder", "you@example.com")}
            />
          </label>

          <label>
            {t("contact.msgLabel", "Message")}
            <textarea
              required
              name="message"
              rows="5"
              placeholder={t("contact.msgPlaceholder", "Tell us how we can help")}
            />
          </label>

          {sent && (
            <p className="form-success">
              <HiCheckCircle /> {t("contact.success", "Thanks—your message has been sent.")}
            </p>
          )}

          <button className="button button-primary" type="submit">
            {t("contact.sendBtn", "Send message")}
          </button>
        </form>
      </div>
    </section>
  );
}
