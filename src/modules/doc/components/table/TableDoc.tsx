import type { ReactNode } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { useTranslation } from 'react-i18next';
import { Table } from '@/components';
import { ExampleCard } from '@/components/card';
import { useTableLabels } from '@/hooks';
import { DocHeader } from '@/modules/doc/shared/DocHeader';
import {
  PAGINATION_FACTS_CODE,
  TABLE_COLUMNS,
  TABLE_CURSOR_PAGINATION,
  TABLE_DEFINITION_CODE,
  TABLE_EVENTS,
  TABLE_IMPORT_CODE,
  TABLE_PAGINATION,
  TABLE_PROPS,
  allUsers,
} from './table.doc';
import { TableColumnHelpers } from './TableColumnHelpers';
import { useTableCursorPagination, useTablePagination } from './useStaticPagination';

interface DocRow {
  [key: string]: string;
}

const referenceColumns = (...keys: [string, string][]): ColumnDef<DocRow, unknown>[] =>
  keys.map(([accessorKey, header]) => ({ accessorKey, header }));

const factColumns = referenceColumns(
  ['fact', 'Fact'],
  ['missing', 'When the backend does not send it']
);

const facts: DocRow[] = [
  { fact: 'page', missing: 'The page the table asked for.' },
  { fact: 'limit', missing: 'The page size the table asked for.' },
  { fact: 'total', missing: 'Not shown. totalPages is used instead, if sent.' },
  { fact: 'totalPages', missing: 'total / limit. With neither: previous and next buttons.' },
  { fact: 'hasNext', missing: 'page < totalPages, or else a full page of rows.' },
  { fact: 'hasPrev', missing: 'page > 1.' },
  { fact: 'nextCursor / prevCursor', missing: 'Cursor tables: no next / previous page.' },
];

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-text-primary text-xl font-semibold">{title}</h2>
        <p className="text-text-secondary mt-1 text-sm">{description}</p>
      </div>
      {children}
    </section>
  );
}

function Reference({ columns, rows }: { columns: ColumnDef<DocRow, unknown>[]; rows: DocRow[] }) {
  const labels = useTableLabels();
  return (
    <div className="overflow-x-auto">
      <Table<DocRow> labels={labels} columns={columns} data={rows} />
    </div>
  );
}

export default function TableDoc() {
  const { t } = useTranslation();
  const labels = useTableLabels();
  const paged = useTablePagination();
  const cursor = useTableCursorPagination();

  const propsRows = TABLE_PROPS.map((prop) => ({
    name: prop.name,
    type: prop.type,
    description: t(prop.descriptionKey),
  }));
  const eventsRows = TABLE_EVENTS.map((event) => ({
    name: event.name,
    payload: event.payload,
    description: t(event.descriptionKey),
  }));

  return (
    <div className="mx-auto w-full space-y-8 px-4 sm:px-6 lg:px-8">
      <DocHeader title={t('table.title')} description={t('table.description')} />

      <ExampleCard
        title={t('table.import.title')}
        description={t('table.import.description')}
        code={TABLE_IMPORT_CODE}
        header="Import"
      />

      <Section title={t('table.definition.title')} description={t('table.definition.description')}>
        <ExampleCard
          title={t('table.definition.title')}
          description={t('table.definition.description')}
          howToUse={t('table.definition.howToUseDescription')}
          usageLabel={t('table.howToUse.title')}
          border={false}
          codeArr={[
            { code: TABLE_DEFINITION_CODE.columns, header: 'Columns' },
            { code: TABLE_DEFINITION_CODE.value, header: 'Rows' },
            { code: TABLE_DEFINITION_CODE.template, header: 'TSX' },
          ]}
          preview={
            <div className="bg-surface-secondary border-border-base/50 w-full rounded-lg border p-6">
              <Table labels={labels} columns={TABLE_COLUMNS} data={allUsers.slice(0, 5)} />
            </div>
          }
        />
      </Section>

      <TableColumnHelpers />

      <Section title={t('table.pagination.title')} description={t('table.pagination.description')}>
        <ExampleCard
          title={t('table.pagination.title')}
          description={t('table.pagination.description')}
          howToUse={t('table.howToUse.description')}
          usageLabel={t('table.howToUse.title')}
          code={TABLE_PAGINATION.code}
          header="TSX"
          border={false}
          preview={
            <div className="border-border-base/50 w-full rounded-lg border p-6">
              <Table
                labels={labels}
                columns={TABLE_COLUMNS}
                data={paged.users}
                pagination={paged.pagination}
                limitOptions={[5, 10, 20]}
                onPageChange={paged.handlePageChange}
                onLimitChange={paged.handleLimitChange}
              />
            </div>
          }
        />
      </Section>

      <Section
        title={t('table.cursorPagination.title')}
        description={t('table.cursorPagination.description')}
      >
        <ExampleCard
          title={t('table.cursorPagination.title')}
          description={t('table.cursorPagination.description')}
          howToUse={t('table.howToUse.description')}
          usageLabel={t('table.howToUse.title')}
          code={TABLE_CURSOR_PAGINATION.code}
          header="TSX"
          border={false}
          preview={
            <div className="border-border-base/50 w-full rounded-lg border p-6">
              <Table
                labels={labels}
                columns={TABLE_COLUMNS}
                data={cursor.users}
                pagination={cursor.pagination}
                limitOptions={[5, 10, 20]}
                onNext={cursor.handleNext}
                onPrev={cursor.handlePrevious}
                onLimitChange={cursor.handleLimitChange}
              />
            </div>
          }
        />
      </Section>

      <section className="space-y-6">
        <div className="space-y-2">
          <h2 className="text-text-primary text-xl font-semibold">What the backend can send</h2>
          <p className="text-text-secondary text-sm">
            Backends report different pagination facts. Map the ones yours sends in the contract;
            the table works out the rest. With a known number of pages it shows numbered pages,
            otherwise previous and next.
          </p>
        </div>
        <ExampleCard
          title="Pagination facts"
          description="Every fact is optional. useDataTable passes complete pagination to Table."
          codeArr={[{ code: PAGINATION_FACTS_CODE, header: 'Facts' }]}
          preview={<Reference columns={factColumns} rows={facts} />}
        />
      </section>

      <Section title={t('table.props.title')} description={t('table.props.description')}>
        <Reference
          columns={referenceColumns(
            ['name', t('table.props.name')],
            ['type', t('table.props.type')],
            ['description', t('table.props.descriptionColumn')]
          )}
          rows={propsRows}
        />
      </Section>

      <Section title={t('table.events.title')} description={t('table.events.description')}>
        <Reference
          columns={referenceColumns(
            ['name', t('table.events.name')],
            ['payload', t('table.events.payload')],
            ['description', t('table.events.descriptionColumn')]
          )}
          rows={eventsRows}
        />
      </Section>
    </div>
  );
}
