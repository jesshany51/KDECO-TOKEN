import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import { Link } from "wouter";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm mx-4 border-primary/20">
        <CardContent className="pt-6 text-center">
          <div className="flex items-center justify-center mb-4">
            <AlertCircle className="h-10 w-10 text-destructive" />
          </div>
          <h1 className="text-2xl font-extrabold text-foreground mb-2">404 Page Not Found</h1>
          <p className="text-sm text-muted-foreground">
            The page you're looking for doesn't exist.
          </p>
          <Link href="/login" className="inline-block mt-4 text-primary font-bold hover:underline">
            Go back to login
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
