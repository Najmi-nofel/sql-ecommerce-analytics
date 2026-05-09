import AggregatesQuery from "@/components/AggregatesQuery";
import CteQuery from "@/components/CteQuery";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JoinQuery from "@/components/JoinQuery";
import Navbar from "@/components/Navbar";
import Schema from "@/components/Schema";
import WindowFunctionQuery from "@/components/WindowFunctionQuery";

export default function Home() {
  return (
    <div>
      <Navbar></Navbar>
      <Header></Header>

      <div className="w-full flex justify-center">
        <div className="h-px w-11/12 bg-linear-to-r from-accent via-primary to-accent opacity-50"></div>
      </div>

      <Schema></Schema>

      <div className="w-full flex justify-center">
        <div className="h-px w-11/12 bg-linear-to-r from-accent via-primary to-accent opacity-50"></div>
      </div>

      <CteQuery></CteQuery>

      <div className="w-full flex justify-center">
        <div className="h-px w-11/12 bg-linear-to-r from-accent via-primary to-accent opacity-50"></div>
      </div>

      <WindowFunctionQuery></WindowFunctionQuery>

      <div className="w-full flex justify-center">
        <div className="h-px w-11/12 bg-linear-to-r from-accent via-primary to-accent opacity-50"></div>
      </div>

      <JoinQuery></JoinQuery>

      <div className="w-full flex justify-center">
        <div className="h-px w-11/12 bg-linear-to-r from-accent via-primary to-accent opacity-50"></div>
      </div>

      <AggregatesQuery></AggregatesQuery>

      <Footer></Footer>
    </div>
  );
}
