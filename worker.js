const QUERY = `
query($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    contributionsCollection(from: $from, to: $to) {
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays { date contributionCount color contributionLevel }
        }
      }
    }
  }
}`;

export default {
  async fetch(request, env) {
    const to = new Date();
    const from = new Date(to.getTime() - 365 * 24 * 3600 * 1000);

    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.GITHUB_TOKEN}`,
        "Content-Type": "application/json",
        "User-Agent": "activity-worker",
      },
      body: JSON.stringify({
        query: QUERY,
        variables: {
          login: "Sh-Ayomide",
          from: from.toISOString(),
          to: to.toISOString(),
        },
      }),
    });

    const json = await res.json();
    if (json.errors || !json.data?.user) {
      return new Response(JSON.stringify({ error: "upstream failed" }), {
        status: 502,
        headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
      });
    }

    return new Response(
      JSON.stringify(json.data.user.contributionsCollection.contributionCalendar),
      {
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
          "Cache-Control": "public, max-age=300",
        },
      }
    );
  },
};
