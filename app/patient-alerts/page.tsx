import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AdminNavigation } from "@/components/AdminNavigation";
import { PatientAlertsView } from "@/components/alerts/PatientAlertsView";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  DATABASE_ID,
  PATIENT_ALERT_COLLECTION_ID,
} from "@/lib/appwrite.config";

const PatientAlertsPage = () => {
  if (!isAdminAuthenticated()) {
    redirect("/?admin=true");
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-7xl flex-col space-y-14">
      <header className="admin-header">
        <Link href="/" className="cursor-pointer">
          <Image
            src="/assets/icons/download.png"
            height={32}
            width={162}
            alt="Greybox"
            className="h-8 w-fit"
          />
        </Link>

        <AdminNavigation />
      </header>

      <main className="admin-main">
        <section className="w-full space-y-4">
          <h1 className="header">Patient Alerts</h1>
          <p className="text-dark-700">
            Review and monitor alerts raised for patients.
          </p>
        </section>

        <section className="w-full">
          <PatientAlertsView
            databaseId={DATABASE_ID}
            patientAlertCollectionId={PATIENT_ALERT_COLLECTION_ID}
          />
        </section>
      </main>
    </div>
  );
};

export default PatientAlertsPage;
