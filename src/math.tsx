export type Item = {
  id: string;
  title: string;
  statement: string;
  topic: string;
  notes: string;
  status: string;
  documents: {kind: string}[];
  links: { url: string; type: string; label: string }[];
  members: string;
  email: string;
  contact: string;
};
