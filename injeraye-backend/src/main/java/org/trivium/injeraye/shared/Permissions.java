package org.trivium.injeraye.shared;

/** What a person may do, by the names IAM holds and every entrance checks. Words for a person live in the catalogs. */
public final class Permissions {

    /** Opens the Company's office: every member of staff holds it. */
    public static final String OFFICE_ACCESS = "OFFICE_ACCESS";

    /** Sees the employers, and whether each may have posts yet. */
    public static final String EMPLOYERS_READ = "EMPLOYERS_READ";

    /** Records an employer and its sites. */
    public static final String EMPLOYERS_RECORD = "EMPLOYERS_RECORD";

    /** Records what makes an employer ready for posts: its licence and TIN checked, a site visited, the agreement signed. */
    public static final String EMPLOYERS_VERIFY = "EMPLOYERS_VERIFY";

    private Permissions() {}
}
