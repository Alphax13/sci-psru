import { T } from "@/components/language";
import type { CommitteeGroup } from "@/features/faculty/committees";

export function CommitteeDirectory({ groups }: { groups: CommitteeGroup[] }) {
  return (
    <div className="committee-directory">
      {groups.map((group, index) => (
        <section
          key={group.title}
          aria-labelledby={`committee-group-${index}`}
          className="committee-group"
        >
          <h2 id={`committee-group-${index}`}>{group.title}</h2>
          <div className="committee-table-wrap">
            <table
              className="committee-table"
              aria-labelledby={`committee-group-${index}`}
            >
              <thead>
                <tr>
                  <th scope="col">
                    <T text="ชื่อ–นามสกุล" />
                  </th>
                  <th scope="col">
                    <T text="ตำแหน่ง" />
                  </th>
                </tr>
              </thead>
              <tbody>
                {group.members.map((member, memberIndex) => (
                  <tr key={`${member.name}-${memberIndex}`}>
                    <th scope="row">{member.name}</th>
                    <td>{member.position}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </div>
  );
}
