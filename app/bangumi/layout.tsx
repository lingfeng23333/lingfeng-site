import { getData } from "@/lib/data";
import DiaryNav from "./DiaryNav";
import "./diary.css";

export default function DiaryLayout({ children }: { children: React.ReactNode }) {
  const { user } = getData();
  return (
    <>
      <DiaryNav name={user.nickname} profile={user.url || `https://bgm.tv/user/${user.id}`} />
      <main>{children}</main>
    </>
  );
}
