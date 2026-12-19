import GitHubProvider from 'next-auth/providers/github';
import { isRecruiterGitHubId } from './recruiterAccess.mjs';

export const authOptions = {
  providers: [
    GitHubProvider({
      clientId: process.env.GITHUB_ID,
      clientSecret: process.env.GITHUB_SECRET,
      authorization: {
        params: {
          scope: 'read:user',
        },
      },
    }),
  ],
  secret: process.env.NEXTAUTH_SECRET,
  session: {
    strategy: 'jwt',
  },
  callbacks: {
    async jwt({ token, account, profile }) {
      if (account?.provider === 'github') {
        const githubId = profile?.id ?? account.providerAccountId;
        if (githubId !== undefined && githubId !== null) {
          token.githubId = String(githubId);
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.isRecruiter = isRecruiterGitHubId(token.githubId);
      }

      return session;
    },
  },
};
