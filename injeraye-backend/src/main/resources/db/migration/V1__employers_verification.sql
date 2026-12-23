-- The employers module: what makes an employer ready for posts (OP-01, BR-07). The employer and its sites are
-- trivium-usm's business and branches; these tables hold only the facts the office records about them, each keyed by
-- the usm business id, and never changed once written (law 3). A correction is a new row naming the one it corrects.

create schema if not exists employers;

-- Who recorded a fact: a member of staff by their account, or an automation by its code, never both (law 4).

create table employers.licence_checks (
    id               uuid        primary key,
    employer_id      bigint      not null,
    licence_number   text        not null check (length(licence_number) between 1 and 64),
    valid_until      date        not null,
    checked_on       date        not null,
    corrects         uuid        references employers.licence_checks (id),
    actor_account_id bigint,
    actor_automation text,
    recorded_at      timestamptz not null,
    check (num_nonnulls(actor_account_id, actor_automation) = 1)
);
create index licence_checks_by_employer on employers.licence_checks (employer_id, recorded_at desc);

create table employers.tin_checks (
    id               uuid        primary key,
    employer_id      bigint      not null,
    tin              text        not null check (tin ~ '^[0-9]{10}$'),
    checked_on       date        not null,
    corrects         uuid        references employers.tin_checks (id),
    actor_account_id bigint,
    actor_automation text,
    recorded_at      timestamptz not null,
    check (num_nonnulls(actor_account_id, actor_automation) = 1)
);
create index tin_checks_by_employer on employers.tin_checks (employer_id, recorded_at desc);

create table employers.site_visits (
    id               uuid        primary key,
    employer_id      bigint      not null,
    site_id          bigint      not null,
    visited_on       date        not null,
    result           text        not null check (result in ('SUITABLE', 'NOT_SUITABLE')),
    note             text        check (length(note) between 1 and 1000),
    corrects         uuid        references employers.site_visits (id),
    actor_account_id bigint,
    actor_automation text,
    recorded_at      timestamptz not null,
    check (num_nonnulls(actor_account_id, actor_automation) = 1)
);
create index site_visits_by_employer on employers.site_visits (employer_id, site_id, recorded_at desc);

create table employers.agreement_signatures (
    id               uuid        primary key,
    employer_id      bigint      not null,
    signed_on        date        not null,
    terms_version    text        not null check (length(terms_version) between 1 and 32),
    corrects         uuid        references employers.agreement_signatures (id),
    actor_account_id bigint,
    actor_automation text,
    recorded_at      timestamptz not null,
    check (num_nonnulls(actor_account_id, actor_automation) = 1)
);
create index agreement_signatures_by_employer on employers.agreement_signatures (employer_id, recorded_at desc);

-- Written once: the application may only read and add, and even the owner's own code is refused a change.

create function employers.refuse_change() returns trigger language plpgsql as $$
begin
    raise exception 'employers.% keeps facts as they were recorded: add a correction instead', tg_table_name
        using errcode = 'restrict_violation';
end;
$$;

do $$
declare
    t text;
begin
    foreach t in array array['licence_checks', 'tin_checks', 'site_visits', 'agreement_signatures'] loop
        execute format('create trigger %I_refuse_update_delete before update or delete on employers.%I '
                       'for each row execute function employers.refuse_change()', t, t);
        execute format('create trigger %I_refuse_truncate before truncate on employers.%I '
                       'for each statement execute function employers.refuse_change()', t, t);

        -- Each employer's facts are its own: the office reads every employer on the root; an employer's user, once
        -- the portal opens, reads its own business alone; a request bound to nothing reads nothing.
        execute format('alter table employers.%I enable row level security', t);
        execute format('alter table employers.%I force row level security', t);
        execute format($p$
            create policy tenant_isolation on employers.%I for all
                using (employer_id = nullif(current_setting('${tenant_setting}', true), '')::bigint
                       or current_setting('${tenant_setting}', true) = '${root_tenant}')
                with check (employer_id = nullif(current_setting('${tenant_setting}', true), '')::bigint
                            or current_setting('${tenant_setting}', true) = '${root_tenant}')
            $p$, t);

        execute format('grant select, insert on employers.%I to ${app_role}', t);
    end loop;
end;
$$;

grant usage on schema employers to ${app_role};
