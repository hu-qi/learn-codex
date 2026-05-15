export interface VersionData {
  id: string;
  title: string;
  subtitle: string;
  coreAddition: string;
  keyInsight: string;
  layer: string;
  prevVersion: string | null;
  pythonSource?: string;
  typescriptSource?: string;
  docs?: Record<string, string>;
  classes?: string[];
  functions?: string[];
  tools?: string[];
  loc?: number;
}

export interface DocData {
  [versionId: string]: {
    [locale: string]: string;
  };
}
