import React from "react";
import {
  FaGithub,
  FaLinkedin,
  FaTwitter,
  FaMedium,
  FaInstagram,
  FaCode,
  FaRegFileCode,
  FaChessPawn,
} from "react-icons/fa";
import {
  SiLeetcode,
  SiCodechef,
  SiGeeksforgeeks,
  SiHackerrank,
  SiCodeforces,
  SiDuolingo,
  SiQuora,
} from "react-icons/si";

const categories = [
  {
    title: "Professional & Social",
    links: [
      {
        name: "LinkedIn",
        url: "https://www.linkedin.com/in/dhananjay-dhawale-829659198/",
        icon: FaLinkedin,
      },
      {
        name: "GitHub",
        url: "https://github.com/dhananjay-dhawale",
        icon: FaGithub,
      },
      {
        name: "Twitter",
        url: "https://twitter.com/nonchalantnerdd",
        icon: FaTwitter,
      },
      {
        name: "Instagram",
        url: "https://instagram.com/djayclicks",
        icon: FaInstagram,
      },
      {
        name: "Medium",
        url: "https://medium.com/@dhananjaydhawale9",
        icon: FaMedium,
      },
      {
        name: "Quora",
        url: "https://www.quora.com/profile/Dhananjay-Dhawle",
        icon: SiQuora,
      },
    ],
  },
  {
    title: "Competitive Programming",
    links: [
      {
        name: "Leetcode",
        url: "https://leetcode.com/piudpie/",
        icon: SiLeetcode,
      },
      {
        name: "Geeks For Geeks",
        url: "https://auth.geeksforgeeks.org/user/chessnoobdj/profile/",
        icon: SiGeeksforgeeks,
      },
      {
        name: "Codeforces",
        url: "https://codeforces.com/profile/djay24",
        icon: SiCodeforces,
      },
      {
        name: "Codechef",
        url: "https://www.codechef.com/users/piudpie",
        icon: SiCodechef,
      },
      {
        name: "HackerRank",
        url: "https://www.hackerrank.com/chesskingdj?hr_r=1",
        icon: SiHackerrank,
      },
      {
        name: "CSES",
        url: "https://cses.fi/user/111362",
        icon: FaCode,
      },
    ],
  },
  {
    title: "Other Interests",
    links: [
      {
        name: "Keybr - Touch Typing",
        url: "https://www.keybr.com/profile/4491fz0",
        icon: FaRegFileCode,
      },
      {
        name: "Lichess",
        url: "https://lichess.org/@/D_JAY",
        icon: FaChessPawn,
      },
      {
        name: "Duolingo",
        url: "https://www.duolingo.com/profile/piudpie?via=share_profile_link",
        icon: SiDuolingo,
      },
      {
        name: "Your Quote",
        url: "https://www.yourquote.in/dhananjay-dhawle-bm8wu/quotes",
        icon: FaMedium,
      },
    ],
  },
];

function profile(link: (typeof categories)[number]["links"][number]) {
  return (
    <a key={link.name} href={link.url} className="btn" data-profile={link.name}>
      <link.icon aria-hidden="true" />
      {link.name}
    </a>
  );
}
export default function Links({ featured = false }) {
  if (featured)
    return (
      <div className="featured">
        {categories[0].links.slice(0, 2).reverse().map(profile)}
      </div>
    );
  return (
    <div className="profiles">
      {categories.map(({ title, links }, i) => (
        <details key={title}>
          <summary>{i === 0 ? "Social & writing" : title}</summary>
          <div className="actions">
            {links.slice(i === 0 ? 2 : 0).map(profile)}
          </div>
        </details>
      ))}
    </div>
  );
}
