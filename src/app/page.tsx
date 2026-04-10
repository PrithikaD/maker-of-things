import { getDirectory } from "../lib/directory";
import DirectoryApp from "../components/DirectoryApp";

export default async function HomePage() {
  const directory = await getDirectory();
  return <DirectoryApp industries={directory} />;
}
