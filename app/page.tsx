import { DayList } from "@/components/DayList";
import { days } from "@/lib/data";

export default function Home() {
  return <DayList days={days.map(({ day, title }) => ({ day, title }))} />;
}
