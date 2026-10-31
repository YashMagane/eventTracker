import { CommuteApp } from "@/components/CommuteApp";
import { SplashScreen } from "@/components/SplashScreen";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col">
      <SplashScreen />
      <CommuteApp />
    </main>
  );
}
