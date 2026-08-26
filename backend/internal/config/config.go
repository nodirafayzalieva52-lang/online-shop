package config

import (
	"fmt"

	"github.com/ilyakaznacheev/cleanenv"
)

type Config struct {
	HTTPPort string `env:"HTTP_PORT" envDefault:":8080"`
	Postgres Postgres
	JWT      JWT
}

type Postgres struct {
	Host     string `env:"DB_HOST" envDefault:"localhost"`
	Port     int    `env:"DB_PORT" envDefault:"5432"`
	User     string `env:"DB_USER" envDefault:"postgres"`
	Password string `env:"DB_PASSWORD" envDefault:"20102010"`
	DBName   string `env:"DB_NAME" envDefault:"nd"`
	SSLMode  string `env:"DB_SSLMODE" envDefault:"disable"`
}

type JWT struct {
	Secret string `env:"JWT_SECRET" envDefault:"super-secret-key"`
	TTL    string `env:"JWT_TTL" envDefault:"24h"`
}

func New(path string) (*Config, error) {
	var conf Config

	// Try given path, then fallback to relative locations
	searchPaths := []string{
		path,
		"config.env",
		"backend/config.env",
		"../config.env",
		"../../config.env",
	}

	var loaded bool
	for _, p := range searchPaths {
		if p == "" {
			continue
		}
		if err := cleanenv.ReadConfig(p, &conf); err == nil {
			loaded = true
			break
		}
	}

	if !loaded {
		if err := cleanenv.ReadEnv(&conf); err != nil {
			return nil, fmt.Errorf("cleanenv.ReadEnv: %w", err)
		}
	}

	if conf.JWT.Secret == "" {
		conf.JWT.Secret = "super-secret-key-production-ready-min-32-chars"
	}

	return &conf, nil
}
