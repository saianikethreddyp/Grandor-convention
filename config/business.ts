/**
 * Convention centre identity, used in the app header and on every PDF.
 * The logo is public/logo.png, a square PNG taken from grandoraconvention.com.
 */
export const BUSINESS = {
  name: "Grandora Convention",
  venue: "The Grand Hall, Narapally, Uppal",
  logo: "/logo.png",
  phone: "+91 91545 20099",
  email: "info@grandoraconvention.com",
  address: "Sy No. 763/a, Pocharam Village, Narepally, Hyderabad – 500088",
  hours: "Mon–Sun 9:00 AM – 9:00 PM",
};

/** Prefix of quotation reference numbers, e.g. CCQ-20260115-7K2M */
export const REFERENCE_PREFIX = "CCQ";

export const ESTIMATE_NOTICE =
  "This quotation is an estimate and does not represent a confirmed hall reservation.";

/** Printed at the end of every PDF. Review these before sending quotations out. */
export const TERMS = [
  "Prices are estimates based on the selections and guest counts listed above, and may change if these are revised.",
  "The hall and services are reserved only after written confirmation from the convention centre.",
  "Food is charged per person, per session, for the guest counts stated in this quotation.",
  "Services not listed in this quotation are not included and will be quoted separately.",
];
